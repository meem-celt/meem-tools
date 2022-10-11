import { Injectable } from '@angular/core';
import { addMonths, format, endOfMonth } from 'date-fns/esm';

@Injectable({
  providedIn: 'root'
})
export class DashboardUtilService {

  today = new Date();

  constructor() { }

  public getTimeRangeForLast1Year(year?: Date): any {
    let startDate;
    let endDate;
    if (year) {
      endDate = endOfMonth(addMonths(year, 12));
      startDate = addMonths(endDate, -11);
    } else {
      startDate = addMonths(this.today, -11);
      endDate = endOfMonth(this.today);
    }
    const timeRange = {
      'start_date': format(startDate, 'yyyy-MM-01'),
      'end_date': format(endDate, 'yyyy-MM-dd')
    }
    return timeRange
  }
}
