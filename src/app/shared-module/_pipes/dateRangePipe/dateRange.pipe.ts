import { Pipe, PipeTransform } from '@angular/core';
import { format } from 'date-fns/esm';

@Pipe({
  name: 'dateRangeFormat'
})
export class DateRangePipe implements PipeTransform {

  transform(value: any): any {
    if (value) {
      let dates = [];
      value = value.split(',');
      if (value.length == 2 || value.length == 1) {
        value.forEach(date => {
          if (new Date(date)) {
            dates.push(format(new Date(date), "dd MMM").concat(" '", format(new Date(date), "yy")));
          }
        });
        return dates.join(" - ");
      } else {
        return null;
      }
    }
  }
}
