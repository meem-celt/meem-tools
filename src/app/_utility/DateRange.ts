import { subMonths, format, startOfMonth, endOfMonth } from 'date-fns';
export class DateRange {
    static dateRange(date) {
        const start_date = subMonths(new Date(date), 7);
        const end_date = date;
        return (format(endOfMonth(start_date), 'yyyy-MM-dd').concat(',' + format(startOfMonth(end_date), 'yyyy-MM-dd')));
    }
}