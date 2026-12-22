import SwiftUI

struct DataExportView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @ObservedObject private var exporter = DataExporter.shared
    
    @State private var selectedDataTypes: Set<DataExporter.ExportData> = [.expenses]
    @State private var selectedFormat: DataExporter.ExportFormat = .csv
    @State private var useDateRange = false
    @State private var startDate = Calendar.current.date(byAdding: .month, value: -1, to: Date()) ?? Date()
    @State private var endDate = Date()
    @State private var isExporting = false
    @State private var exportedFileURL: URL?
    @State private var showingShareSheet = false
    @State private var showingAlert = false
    @State private var alertMessage = ""
    
    var body: some View {
        Group { // pushed from Settings: the Settings stack gives the back button
            Form {
                Section("export_data_types".localized) {
                    ForEach(DataExporter.ExportData.allCases, id: \.self) { dataType in
                        HStack {
                            HeroIcon(systemName: dataType.icon)
                                .foregroundStyle(NightTheme.accent)
                                .frame(width: 20)
                            
                            Text(dataType.localizedName)
                            
                            Spacer()
                            
                            if selectedDataTypes.contains(dataType) {
                                HeroIcon(systemName: "checkmark")
                                    .foregroundStyle(NightTheme.accent)
                            }
                        }
                        .contentShape(Rectangle())
                        .onTapGesture {
                            toggleDataType(dataType)
                        }
                        .accessibilityElement(children: .combine)
                        .accessibilityAddTraits(selectedDataTypes.contains(dataType) ? [.isButton, .isSelected] : .isButton)
                    }
                }
                .listRowBackground(NightTheme.glassFill)
                .listRowSeparatorTint(NightTheme.hair)
                
                Section("export_format_section".localized) {
                    ForEach(DataExporter.ExportFormat.allCases, id: \.self) { format in
                        let isSelected = selectedFormat == format
                        HStack {
                            HeroIcon(systemName: format.icon)
                                .foregroundStyle(NightTheme.accent)
                                .frame(width: 20)

                            Text(format.rawValue)

                            Spacer()

                            // One fixed-size indicator: the ring stays put and the
                            // inner dot grows in, so the row layout never changes.
                            ZStack {
                                Circle()
                                    .strokeBorder(isSelected ? NightTheme.accent : NightTheme.secondaryLabel, lineWidth: 1.5)
                                Circle()
                                    .fill(NightTheme.accent)
                                    .padding(5)
                                    .scaleEffect(isSelected || reduceMotion ? 1 : 0.01)
                                    .opacity(isSelected ? 1 : 0)
                            }
                            .frame(width: 22, height: 22)
                        }
                        .contentShape(Rectangle())
                        .onTapGesture {
                            guard selectedFormat != format else { return }
                            withAnimation(reduceMotion ? .easeInOut(duration: 0.2) : .smooth(duration: 0.35)) {
                                selectedFormat = format
                            }
                        }
                        .listRowBackground(NightTheme.glassFill)
                        .accessibilityElement(children: .combine)
                        .accessibilityAddTraits(isSelected ? [.isButton, .isSelected] : .isButton)
                    }
                }
                .sensoryFeedback(.selection, trigger: selectedFormat)
                .listRowSeparatorTint(NightTheme.hair)
                
                Section("date_range_section".localized) {
                    Toggle("use_date_range".localized, isOn: $useDateRange)
                    
                    if useDateRange {
                        DatePicker("start_date".localized, selection: $startDate, displayedComponents: .date)
                        DatePicker("end_date".localized, selection: $endDate, in: startDate..., displayedComponents: .date)
                    }
                }
                .listRowBackground(NightTheme.glassFill)
                .listRowSeparatorTint(NightTheme.hair)
                .onChange(of: startDate) { _, newStart in
                    // The end picker's range only limits new picks; keep an older end valid.
                    if endDate < newStart { endDate = newStart }
                }
            }
            .scrollContentBackground(.hidden)
            .background(NightGround())
            .navigationTitle("export_data_title".localized)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button(action: exportData) {
                        // Same width while exporting: the label stays in place, hidden under the spinner.
                        Text("export_button".localized)
                            .opacity(isExporting ? 0 : 1)
                            .overlay {
                                if isExporting { ProgressView().controlSize(.small) }
                            }
                    }
                    .disabled(selectedDataTypes.isEmpty || isExporting)
                }
            }
            .sheet(isPresented: $showingShareSheet) {
                if let url = exportedFileURL {
                    ShareSheet(items: [url])
                }
            }
            .alert("export_status_title".localized, isPresented: $showingAlert) {
                Button("ok".localized) { }
            } message: {
                Text(alertMessage)
            }
        }
        .tint(NightTheme.accent)
    }
    
    private func toggleDataType(_ dataType: DataExporter.ExportData) {
        if dataType == .all {
            if selectedDataTypes.contains(.all) {
                selectedDataTypes.removeAll()
            } else {
                selectedDataTypes = Set(DataExporter.ExportData.allCases)
            }
        } else {
            if selectedDataTypes.contains(dataType) {
                selectedDataTypes.remove(dataType)
                selectedDataTypes.remove(.all)
            } else {
                selectedDataTypes.insert(dataType)
                
                // Check if all individual types are selected
                let individualTypes = Set(DataExporter.ExportData.allCases.filter { $0 != .all })
                if selectedDataTypes.isSuperset(of: individualTypes) {
                    selectedDataTypes.insert(.all)
                }
            }
        }
    }
    
    private func exportData() {
        isExporting = true
        // Read state and data here on main; the background queue only formats.
        let dateRange = useDateRange ? Self.wholeDays(from: startDate, to: endDate) : nil
        let dataTypes = selectedDataTypes
        let format = selectedFormat
        let snapshot = DataExporter.Snapshot()
        
        DispatchQueue.global(qos: .userInitiated).async {
            let fileURL = exporter.exportData(
                dataTypes: dataTypes,
                format: format,
                dateRange: dateRange,
                data: snapshot
            )
            
            DispatchQueue.main.async {
                isExporting = false
                
                // Success opens only the share sheet; an alert at the same time made both glitch.
                if let url = fileURL {
                    exportedFileURL = url
                    showingShareSheet = true
                } else {
                    alertMessage = "export_failed".localized
                    showingAlert = true
                }
            }
        }
    }

    /// Start of the start day to the last moment of the end day. Never traps:
    /// an end before the start collapses to the start day.
    private static func wholeDays(from start: Date, to end: Date) -> DateInterval {
        let cal = Calendar.current
        let first = cal.startOfDay(for: start)
        let lastDay = max(first, cal.startOfDay(for: end))
        let next = cal.date(byAdding: .day, value: 1, to: lastDay) ?? lastDay.addingTimeInterval(86_400)
        return DateInterval(start: first, end: max(first, next.addingTimeInterval(-0.001)))
    }
}

// MARK: - Share Sheet
struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]
    
    func makeUIViewController(context: Context) -> UIActivityViewController {
        let controller = UIActivityViewController(activityItems: items, applicationActivities: nil)
        return controller
    }
    
    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}

#Preview {
    DataExportView()
}
