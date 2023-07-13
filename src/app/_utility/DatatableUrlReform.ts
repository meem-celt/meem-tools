import { toDate, add, format } from 'date-fns/esm';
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
        } else if (url.includes('year')) {
            url = url.replaceAll('{year}', (format(new Date(), 'yyyy-MM-dd') + ',' + format(toDate(add(new Date(), { days: 365 })), 'yyyy-MM-dd')));
        }
        return url;
    }
}