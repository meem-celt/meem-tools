import { Pipe, PipeTransform } from '@angular/core';
import { format, formatDistanceStrict, subDays } from 'date-fns/esm'
@Pipe({
    name: 'formatTimeDifference'
})
export class FormatTimeDifferencePipe implements PipeTransform {

    transform(value: Date, arg?: String): unknown {
        if(value) {
            if(arg === 'isHumanReadableDateTime') {
              return format(new Date(value), "dd MMM' ''").concat(format(new Date(value), 'yy')) + ', ' + (format(new Date(value), 'hh:mm a'));
            }
            let history_diff = formatDistanceStrict(subDays(new Date(value), 0), new Date(), { addSuffix: true });
            if (history_diff && history_diff.includes('days')) {
                const days = Number(history_diff.split(" days")[0]);
                if (days >= 7) {
                    const week = Number((days / 7).toFixed());
                    history_diff = (week.toString()).concat((week === 1 ? ' week' : ' weeks') + ' ago');
                }
            }
    
            return history_diff;
        }
    }

}
