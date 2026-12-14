import Foundation

struct CurrencyFormatter {

    // MARK: - Cached formatters
    //
    // NumberFormatter is expensive to allocate (locale lookups, ICU setup).
    // CurrencyFormatter.format is called for every list row on every redraw,
    // so we cache one formatter per (currency, style) and reuse it.
    // All access is funneled through a serial queue because NumberFormatter
    // is not safe to mutate from multiple threads concurrently.

    private static let cacheQueue = DispatchQueue(label: "com.tursunov.SmartSpend.currencyformatter")
    private static var fullCache: [String: NumberFormatter] = [:]
    private static var compactCache: [String: NumberFormatter] = [:]

    private static let percentFormatter: NumberFormatter = {
        let f = NumberFormatter()
        f.numberStyle = .percent
        f.maximumFractionDigits = 1
        return f
    }()

    private static func compactFormatter(for currency: Currency) -> NumberFormatter {
        cacheQueue.sync {
            if let f = compactCache[currency.rawValue] { return f }
            let f = NumberFormatter()
            f.numberStyle = .currency
            f.currencyCode = currency.rawValue
            f.locale = currency.locale
            f.maximumFractionDigits = 0
            compactCache[currency.rawValue] = f
            return f
        }
    }

    // MARK: - Public API

    static func format(_ amount: Double, currency: Currency) -> String {
        if shouldUseCompactDisplay(amount, currency: currency) {
            return formatChartCompact(amount, currency: currency)
        }

        return formatFull(amount, currency: currency)
    }

    static func formatFull(_ amount: Double, currency: Currency) -> String {
        cacheQueue.sync {
            let formatter: NumberFormatter
            if let cached = fullCache[currency.rawValue] {
                formatter = cached
            } else {
                formatter = NumberFormatter()
                if currency == .uzs {
                    formatter.numberStyle = .decimal
                    formatter.locale = Locale(identifier: "en_US")
                    formatter.groupingSeparator = ","
                } else {
                    formatter.numberStyle = .currency
                    formatter.currencyCode = currency.rawValue
                    formatter.locale = currency.locale
                }
                fullCache[currency.rawValue] = formatter
            }

            let hasCents = currency != .uzs && amount.isFinite && amount.rounded() != amount
            formatter.minimumFractionDigits = hasCents ? 2 : 0
            formatter.maximumFractionDigits = currency == .uzs ? 0 : 2
            if let formatted = formatter.string(from: NSNumber(value: amount)) {
                return currency == .uzs ? "\(formatted) so'm" : formatted
            }
            return "\(amount) \(currency.symbol)"
        }
    }

    static func formatCompact(_ amount: Double, currency: Currency) -> String {
        formatChartCompact(amount, currency: currency)
    }

    static func formatChartCompact(_ amount: Double, currency: Currency) -> String {
        let absolute = abs(amount)
        let sign = amount < 0 ? "-" : ""
        // One decimal under 100 ("15.5M"), whole numbers above ("250K"); no trailing ".0".
        // A value that rounds up to 1000 moves to the next unit (999,960 -> "1M", not "1000K").
        let units: [(divisor: Double, suffix: String)] = [(1_000_000_000, "B"), (1_000_000, "M"), (1_000, "K"), (1, "")]
        func rounded(_ index: Int) -> (value: Double, decimals: Int) {
            let raw = absolute / units[index].divisor
            let decimals = raw < 100 ? 1 : 0
            let factor = decimals == 1 ? 10.0 : 1.0
            let value = (raw * factor).rounded() / factor
            return (value, value.rounded() == value ? 0 : decimals)
        }
        var index = units.firstIndex { absolute >= $0.divisor } ?? units.count - 1
        var (value, decimals) = rounded(index)
        if value >= 1000, index > 0 {
            index -= 1
            (value, decimals) = rounded(index)
        }
        let suffix = units[index].suffix
        let number = String(format: "%.\(decimals)f", value)

        switch currency {
        case .uzs:
            return "\(sign)\(number)\(suffix) so'm"
        default:
            let symbol = localizedCurrencySymbol(for: currency)
            if symbol == currency.rawValue {
                return "\(sign)\(currency.rawValue) \(number)\(suffix)"
            }
            return "\(sign)\(symbol)\(number)\(suffix)"
        }
    }

    static func formatPercentage(_ value: Double) -> String {
        percentFormatter.string(from: NSNumber(value: value)) ?? "\(Int(value * 100))%"
    }

    static func formatWithSymbol(_ amount: Double, currency: Currency) -> String {
        format(amount, currency: currency)
    }

    private static func shouldUseCompactDisplay(_ amount: Double, currency: Currency) -> Bool {
        let absolute = abs(amount)
        switch currency {
        case .uzs, .irr, .idr, .vnd, .krw:
            return absolute >= 100_000
        case .jpy, .clp, .cop, .huf:
            return absolute >= 1_000_000
        default:
            return absolute >= 10_000
        }
    }

    private static func localizedCurrencySymbol(for currency: Currency) -> String {
        let formatter = compactFormatter(for: currency)
        return formatter.currencySymbol ?? currency.rawValue
    }
}
