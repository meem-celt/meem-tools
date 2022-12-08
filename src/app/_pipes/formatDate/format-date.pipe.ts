import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatDate'
})
export class FormatDatePipe implements PipeTransform {

  transform(date: string, ...args: any[]): any {
    let month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    let start_date: any = '';
    let end_date: any = '';
    let dates = date.split(" | ");
    if(dates.length == 2){
      if(dates[0].trim()){
        start_date = new Date(dates[0]);
      }
      if(dates[1].trim()){
        end_date = new Date(dates[1]);
      }
    }

    else if(date.trim()){
      start_date = new Date(date);
    }
    let dateString = "";
    if (start_date){
      dateString = this.pad(start_date.getDate()) + " "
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
        endDateString = this.pad(start_date.getDate()) + " "
                     + month_names[end_date.getMonth()] + " '"
                     + end_date.getFullYear() % 100;
        dateString += ' - ' + endDateString;
      }
      else{
        dateString += ' - ';
      }
    }
    return dateString;
  }

  pad(n) {
    return (n < 10) ? ("0" + n) : n;
  }

}
