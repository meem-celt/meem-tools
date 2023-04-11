import { Pipe, PipeTransform } from '@angular/core';
import { format } from 'date-fns/esm';

@Pipe({
  name: 'dateRangeTimeFormat'
})
export class DateRangeTimePipe implements PipeTransform {

  transform(value: any): any {
    if (value && value !== '-') {
      let dates = [];
      value = value.toString().split(',');
      if (value.length == 2 || value.length == 1) {
        value.forEach(date => {
          if (date && new Date(date) && date !== "Invalid Date") {
            dates.push(format(new Date(date), "dd MMM").concat(" '", format(new Date(date), "yy hh:mm a")));
          }
        });
        return dates.join(" - ")
      } else {
        return null;
      }
    }
  }
}
