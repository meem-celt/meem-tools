import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatDate'
})
export class FormatDatePipe implements PipeTransform {

  transform(date: string, ...args: any[]): any {
    let month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    // console.log(date);
    let start_date: any;
    let end_date: any;
    let dates = date.split(", ");
    if(dates.length > 1){
      if(dates[0]){
        start_date = new Date(dates[0]);
      }
      else{
        start_date = "";
      }
      if(dates[1]){
        end_date = new Date(dates[1]);
      }
      else{
        end_date = "";
      }

    }
    else if(date){
      start_date = new Date(date);
    }
    else{
      start_date = "";
    }
    let dateString = "";
    if (start_date){
      dateString = start_date.getDate() + " "
                   + month_names[start_date.getMonth()] + " '"
                   + start_date.getFullYear() % 100;
    }
    else{
      dateString = "-";
    }
    if(dates.length > 1){
      if(end_date){
        end_date = new Date(end_date);
        let endDateString = "";
        endDateString = end_date.getDate() + " "
                     + month_names[end_date.getMonth()] + " '"
                     + end_date.getFullYear() % 100;
        dateString += ' - ' + endDateString;
      }
      else{
        dateString += ' - ';
      }
    }
    // console.log(dateString);
    return dateString;
  }

}
