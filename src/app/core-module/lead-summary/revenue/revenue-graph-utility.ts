import { addMonths, isAfter, isBefore, isSameMonth, subMonths } from 'date-fns/esm';

export class RevenueGraphUtlity {
    public static paginations(result, data, dateRange, previousAction, currentMidDate, expand, initial_date) {
        let nextMidDate, previousMidDate;
        if (result.length > 0) {
            if (result[0] && !isSameMonth(new Date(dateRange['end_date']), new Date(result[0]['monthly'])) && isAfter(new Date(dateRange['end_date']), new Date())
                && (previousAction === 'right' || previousAction == undefined) && isAfter(new Date(data[0]['month']), new Date())) {
                nextMidDate = null;
            } else {
                nextMidDate = addMonths(currentMidDate, expand ? 14 : 7);
            }
            if (result[result.length - 1] && !isSameMonth(new Date(dateRange['start_date']), new Date(result[result.length - 1]['monthly']))
                && (previousAction === 'left' || previousAction == undefined) && isBefore(new Date(data[data.length - 1]['month']), initial_date)) {
                previousMidDate = null;
            } else {
                previousMidDate = subMonths(currentMidDate, expand ? 14 : 7);
            }
            } else {
            if (previousAction == 'left' && isBefore(new Date(data[data.length - 1]['month']), initial_date)) {
                previousMidDate = null;
            } else {
                previousMidDate = subMonths(currentMidDate, expand ? 14 : 7);
            }
            if ((previousAction == 'right' || previousAction == undefined) && isAfter(new Date(data[0]['month']), new Date())) {
                nextMidDate = null;
            } else {
                nextMidDate = addMonths(currentMidDate, expand ? 14 : 7);
            }
        }
        return {'nextMidDate': nextMidDate, 'previousMidDate': previousMidDate};
    }
}