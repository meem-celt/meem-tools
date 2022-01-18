import { Pipe, PipeTransform } from '@angular/core';
import { formatDistanceStrict, subDays } from 'date-fns'
@Pipe({
    name: 'formatTimeDifference'
})
export class FormatTimeDifferencePipe implements PipeTransform {

    transform(value: Date, ...args: unknown[]): unknown {
        let history_diff = formatDistanceStrict(subDays(new Date(value), 0), new Date(), { addSuffix: true });
        if (history_diff && history_diff.includes('days')) {
            const days = Number(history_diff.split(" days")[0]);
            if (days >= 7) {
                const week = days / 7;
                history_diff = (week.toFixed(0)).toString().concat(week === 1 ? ' week' : ' weeks' + ' ago');
            }
        }

        return history_diff;
    }

}
