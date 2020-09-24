import { DateRange } from '../_utility/DateRange';
export class DatatableUrlReform {
    static urlReform(url) {
        var date = new Date();
        if (url.includes('created')) {
            var dateString = date.getFullYear() + "-"
                + (date.getMonth() + 1) + "-"
                + date.getDate();
            url = url + dateString;
        } else if (url.includes('dateRange')) {
            const dateRange = DateRange.dateRange(date);
            const index = url.indexOf('dateRange') + 'dateRAnge'.length + 1;
            url = url.slice(0, index) + dateRange + url.slice(url.indexOf('&'));
        }
        return url;
    }
}