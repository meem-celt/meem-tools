import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatTimeDifference'
})
export class FormatTimeDifferencePipe implements PipeTransform {

  transform(value: Date, ...args: unknown[]): unknown {
    let hourDiff = new Date().getTime() - new Date(value).getTime(); //in ms
    let secDiff = hourDiff / 1000; //in s
    let minDiff = hourDiff / 60 / 1000; //in minutes
    let hDiff = hourDiff / 3600 / 1000; //in hours
    let humanReadable = {};
    let history_diff;
    humanReadable['hours'] = Math.floor(hDiff);
    humanReadable['minutes'] = Math.floor(minDiff - 60 * humanReadable['hours']);
    if (hDiff >= 24) {
        const dayDiff = Math.floor(Math.floor(hDiff) / 24);
        if (dayDiff > 7) {
            const week = Math.floor(dayDiff / 7);
            if (week > 4) {
                let monthsDiff = (new Date().getFullYear() - new Date(value).getFullYear()) * 12;
                monthsDiff += new Date().getMonth();
                monthsDiff -= new Date(value).getMonth();
                monthsDiff <= 0 ? 0 : monthsDiff;
                if (monthsDiff > 12) {
                    const years = Math.floor(monthsDiff / 12);
                    history_diff = years <= 1 ? `${Math.floor(monthsDiff / 12)} year ago` : `${Math.floor(monthsDiff / 12)} years ago`;
                } else {
                    history_diff = monthsDiff <= 1 ? `${monthsDiff} month ago` : `${monthsDiff} months ago`;
                }
            } else {
                history_diff = week <= 1 ? `${week} week ago` : `${week} weeks ago`;
            }
        } else { // days
            const days = Math.floor(Math.floor(hDiff) / 24);
            history_diff = days <= 1 ? `${days} day ago` : `${days} days ago`;
        }
    } else {
        if (Math.floor(hDiff) > 0) { // hours
            const hours = Math.floor(hDiff);
            history_diff = hours <= 1 ? `${hours} hr ago` : `${hours} hrs ago`;
        } else { // minutes or seconds
            let minutes = Math.floor(minDiff - 60 * humanReadable['hours']);
            history_diff = minutes > 0 ? `${minutes} minutes ago` : ` ${Math.floor(secDiff - ((60 * 60 * humanReadable['hours']) + (60 * humanReadable['minutes'])))} seconds ago`;
        }
    }
    return history_diff;
  }

}
