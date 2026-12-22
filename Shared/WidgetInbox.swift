import Foundation

/// Expenses added from the widget, waiting for the app to take them: one file each.
/// The widget never writes the app's own `expenses`, because an app asleep in memory
/// would later save its older list over it.
struct WidgetInbox {
    /// How long a tile offers Undo after a tap.
    static let undoWindow: TimeInterval = 60

    let directory: URL

    static var live: WidgetInbox? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: "group.ai.humblebee.smartspend")
            .map { WidgetInbox(directory: $0.appendingPathComponent("WidgetInbox", isDirectory: true)) }
    }

    /// Oldest first. A file that cannot be read is skipped, not deleted.
    func expenses() -> [Expense] {
        let files = (try? FileManager.default.contentsOfDirectory(at: directory, includingPropertiesForKeys: nil)) ?? []
        return files.filter { $0.pathExtension == "json" }
            .compactMap { try? JSONDecoder().decode(Expense.self, from: Data(contentsOf: $0)) }
            .sorted { $0.date < $1.date }
    }

    /// Saves a usual expense. A second tap before the tile has changed to Undo is ignored.
    func add(_ usual: UsualExpense, now: Date = Date()) throws {
        guard undoable(usual, now: now) == nil else { return }
        let expense = Expense(title: usual.title, amount: usual.amount, categoryId: usual.categoryId, date: now)
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        try JSONEncoder().encode(expense)
            .write(to: file(expense.id), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    func remove(_ id: UUID) {
        try? FileManager.default.removeItem(at: file(id))
    }

    /// The expense this tile added less than a minute ago, if the app has not taken it yet.
    func undoable(_ usual: UsualExpense, now: Date = Date()) -> Expense? {
        expenses().last {
            $0.title == usual.title && $0.amount == usual.amount && $0.categoryId == usual.categoryId
                && (0..<Self.undoWindow).contains(now.timeIntervalSince($0.date))
        }
    }

    private func file(_ id: UUID) -> URL {
        directory.appendingPathComponent(id.uuidString).appendingPathExtension("json")
    }
}
