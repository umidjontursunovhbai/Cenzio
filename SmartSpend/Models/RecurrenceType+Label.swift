import Foundation

extension RecurrenceType {
    /// Localized frequency label for UI; `rawValue` stays the stable storage/export value.
    var localizedName: String {
        switch self {
        case .daily: return "recurrence_daily".localized
        case .weekly: return "recurrence_weekly".localized
        case .biweekly: return "recurrence_biweekly".localized
        case .monthly: return "recurrence_monthly".localized
        case .quarterly: return "recurrence_quarterly".localized
        case .yearly: return "recurrence_yearly".localized
        }
    }
}
