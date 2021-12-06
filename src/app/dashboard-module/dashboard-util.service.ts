import { Injectable } from '@angular/core';
import { addMonths, format } from 'date-fns';

@Injectable({
  providedIn: 'root'
})
export class DashboardUtilService {

  today = new Date();

  constructor() { }

  public getTimeRangeForLast1Year(): any{
    let startDate = addMonths(this.today, -11);
    const timeRange ={
      'start_date': startDate.getFullYear() + '-' + format(startDate, 'MM') +'-01',
      'end_date': this.today.getFullYear() + '-' + format(this.today, 'MM') + '-' +this.today.getUTCDate()
    }
    return timeRange
  }
}
