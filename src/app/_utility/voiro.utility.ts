import { DateRange } from "./DateRange";

export class VoiroUtility {
    public static rateCalcForGoal(data) {
        let original_value, startDate, endDate;
        if (!data.hasOwnProperty('revenueType') || !data['revenueType']) {
            return 0;
        }
        let revenueType = data.revenueType.name;
        let calculated_rate = data.rate;
        let quantity = data.quantity;
        let local_divider = data.revenueType.hasOwnProperty('unitCostDivider') ? data.revenueType.unitCostDivider : 1;

        if (data.hasOwnProperty('booked_revenue')) {
            return data['booked_revenue'] ? data['booked_revenue'] : 0;
        }

        if (revenueType == "SOV%") {
            if (data.hasOwnProperty('startDate')) {
                startDate = data['startDate'];
            }
            if (data.hasOwnProperty('endDate')) {
                endDate = data['endDate'];
            }
            startDate = new Date(startDate);
            endDate = new Date(endDate);
            const days = DateRange.getDaysBetweenTowDates(startDate, endDate);
            if (quantity > 0) {
                original_value = (calculated_rate * (quantity / 100.0));
            }
            if (days > 0) {
                original_value = original_value * days;
            }
        }
        else if (revenueType == "CPD") {
            if (data.hasOwnProperty('startDate')) {
                startDate = data['startDate'];
            }
            if (data.hasOwnProperty('endDate')) {
                endDate = data['endDate'];
            }
            startDate = new Date(startDate);
            endDate = new Date(endDate);
            const days = DateRange.getDaysBetweenTowDates(startDate, endDate);
            if (days > 0) {
                original_value = original_value * days;
            }
        }
        else {
            if (quantity > 0 && local_divider > 0) {
                original_value = (calculated_rate * (quantity / local_divider));
            }
        }
        return original_value;
    }
}