import { toDate, add } from 'date-fns';
import { DateRange } from '../_utility/DateRange';
export class DatatableUrlReform {
    static urlReform(url) {
        let date = new Date();
        let dateString = date.getFullYear() + "-"
        + (date.getMonth() + 1) + "-"
        + date.getDate();
        if (url.includes('created')) {
            url = url + dateString;
        } else if (url.includes('dateRange')) {
            const dateRange = DateRange.dateRange(date);
            const index = url.indexOf('dateRange') + 'dateRAnge'.length + 1;
            url = url.slice(0, index) + dateRange + url.slice(url.indexOf('&'));
        } else if (url.includes('today')) {
            url = url.replaceAll('{today}', dateString);
        } else if (url.includes('tomorrow')) {
            const tomorrow = toDate(add(new Date(), { days: 1 }));
            url = url.replaceAll('{tomorrow}', new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]);
        }
        return url;
    }
}