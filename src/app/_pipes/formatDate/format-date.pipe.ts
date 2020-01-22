import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatDate'
})
export class FormatDatePipe implements PipeTransform {

  transform(date: string, ...args: any[]): any {
    let month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    let start_date = new Date();
    let end_date = new Date();
    let dates = date.split(",");
    if(dates.length > 1){
      start_date = new Date(dates[0]);
      end_date = new Date(dates[1]);
    }
    else{
      start_date = new Date(date);
    }

    let dateString = "";
    dateString = start_date.getDate() + " "
                 + month_names[start_date.getMonth()] + " '"
                 + start_date.getFullYear() % 100;
    if(dates.length > 1){
      end_date = new Date(end_date);
      let endDateString = "";
      endDateString = end_date.getDate() + " "
                   + month_names[end_date.getMonth()] + " '"
                   + end_date.getFullYear() % 100;
      dateString += ' - ' + endDateString
    }
    return dateString;
  }

}
