import { subMonths, format, startOfMonth, endOfMonth } from 'date-fns';
export class DateRange {
    static dateRange(date) {
        const start_date = subMonths(new Date(date), 12);
        const end_date = date;
        return (format(endOfMonth(start_date), 'yyyy-MM-dd').concat(',' + format(startOfMonth(end_date), 'yyyy-MM-dd')));
    }

    static getDaysBetweenTowDates(startDate, endDate){
        let output = 0;
        // One day Time in ms (milliseconds)
        var one_day = 1000 * 60 * 60 * 24
        // To Calculate the result in milliseconds and then converting into days
        output = Math.round((endDate-startDate)/(one_day));
        // To remove the decimals from the (Result) resulting days value
        output = output + 1;
        return output
    }
}