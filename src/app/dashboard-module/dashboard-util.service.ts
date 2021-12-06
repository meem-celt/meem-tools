import { Injectable } from '@angular/core';
import { addMonths, format, endOfMonth } from 'date-fns';

@Injectable({
  providedIn: 'root'
})
export class DashboardUtilService {

  today = new Date();

  constructor() { }

  public getTimeRangeForLast1Year(): any{
    const startDate = addMonths(this.today, -11);
    const endDate = endOfMonth(this.today);
    const timeRange ={
      'start_date': format(startDate, 'yyyy-MM-01'),
      'end_date': format(endDate, 'yyyy-MM-dd')
    }
    return timeRange
  }
}
