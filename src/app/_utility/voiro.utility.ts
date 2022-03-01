import { DateRange } from "./DateRange";

export class VoiroUtility {
    public static rateCalcForGoal(data, revenueTypes=[]) {
        let original_value = 0, startDate, endDate, local_divider;
        if ((data && (!data.hasOwnProperty('revenueType') || !data['revenueType'])) || !data) {
            return 0;
        }
        let revenueType = data.revenueType.name;
        let calculated_rate = data.rate;
        let quantity: number;
        if (!data.vtr) {
            quantity = data.quantity;
        } else {
            quantity = Number(((data.quantity * data.vtr) / 100).toFixed(0));
        }
        if (typeof data.revenueType == "object" && "revenueType" in data && data.revenueType.hasOwnProperty('unitCostDivider')) {
            local_divider = data.revenueType['unitCostDivider'];
        } else if (typeof data.revenueType == "number" && "revenueType" in data && typeof revenueTypes == "object") {
            const revenueTypeObj = revenueTypes.filter(item => item["id"]===data.revenueType)
            if (revenueTypeObj && revenueTypeObj[0] && revenueTypeObj[0].hasOwnProperty('unitCostDivider')) {
                local_divider = revenueTypeObj[0]['unitCostDivider'];
                revenueType = revenueTypeObj[0]['name'];
            } else {
                local_divider = 1;
            }
        } else {
            local_divider = 1;
        }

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
        } else if (revenueType == "CPD") {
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
                original_value = calculated_rate * days;
            }
        } else {
            if (quantity > 0 && local_divider > 0) {
                original_value = (calculated_rate * (quantity / local_divider));
            }
        }
        return original_value;
    }
}
