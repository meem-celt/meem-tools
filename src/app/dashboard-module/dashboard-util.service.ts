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
      'start_date': format(startDate, 'yyyy-MM-01'),
      'end_date': format(this.today, 'yyyy-MM-dd')
    }
    return timeRange
  }
}
