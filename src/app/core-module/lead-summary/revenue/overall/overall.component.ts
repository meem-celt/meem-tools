import { Component, OnInit, Input, ViewChild, ElementRef, OnChanges, SimpleChange, SimpleChanges } from '@angular/core';
import { addMonths, subMonths, format, eachMonthOfInterval, isSameMonth, isSameYear, startOfMonth, endOfMonth, isBefore, isAfter } from 'date-fns';
import { RevenueGraphData } from '../revenue.component';
import { ApiService } from 'src/app/_services/api.service';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-overall',
  templateUrl: './overall.component.html',
  styleUrls: ['./overall.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class OverallComponent implements OnChanges {
  @Input() expand: boolean;

  data: RevenueGraphData[];
  currentMonth = true;
  currentMidDate = new Date();
  previousMidDate = subMonths(new Date(), 7);
  nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);;
  previousAction: String;
  loaded = false;


  constructor(private api: ApiService) {
    this.overallGraph(this.currentMidDate);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.expand && changes.expand.currentValue !== undefined) {
      this.data = [];
      this.overallGraph(this.currentMidDate);
    }
  }

  loadData(event) {
    console.log(event);
    const date = event.date;
    this.previousAction = event.action;
    this.nextMidDate = addMonths(date, this.expand ? 14 : 7);
    this.previousMidDate = subMonths(date, this.expand ? 14 : 7);
    this.overallGraph(date);
  }

  getOverallDates(month) {
    const start_date = subMonths(new Date(month), this.expand ? 12 : 4);
    const end_date = addMonths(new Date(month), this.expand ? 3 : 3);
    return {
      "start_date": format(startOfMonth(start_date), 'yyyy-MM-dd'),
      "end_date": format(endOfMonth(end_date), 'yyyy-MM-dd')
    }
  }

  overallGraph(date) {
    this.currentMidDate = date;
    const dateRange = this.getOverallDates(date);
    let params = {
      "report_parameters": {
        'time_dimension': "monthly",
        "date_range": dateRange,
        "metrics": [
          "bookedRevenue",
          "deliveredRevenue",
          "target"
        ],
        "order_by": [
          {
            "field_name": "monthly"
          }
        ]
      }
    };
    const url = "core/salesPersonMetrics/metrics/";
    this.api.postBaseURL(url, params).subscribe(result => {
      let temp = [];
      if (result[0] && !isSameMonth(new Date(dateRange['end_date']), new Date(result[0]['monthly'])) && isAfter(new Date(dateRange['end_date']), new Date())) {
        this.nextMidDate = null;
      }
      if (result[result.length - 1] && !isSameMonth(new Date(dateRange['start_date']), new Date(result[result.length - 1]['monthly']))) {
        this.previousMidDate = null;
      }
      if (result.length == 0) {
        if (!this.previousAction || this.previousAction == 'right') {
          this.nextMidDate = null;
        }
        if (this.previousAction == 'left') {
          this.previousMidDate = null;
        }
      }
      result.forEach(element => {
        const date = new Date(element.monthly);
        const t = {
          month: date,
          label: format(date, "MMM '''").concat(format(date, 'yy')),
          target: element.target__sum,
          booked: element.bookedRevenue__sum,
          delivered: element.deliveredRevenue__sum
        }
        temp.push(t);
      });
      this.finalDataToGraph(temp);
    });
  }

  finalDataToGraph(data) {
    let temp = []
    const btwDate = this.getOverallDates(this.currentMidDate);
    const monthsBtw = eachMonthOfInterval({ 'start': new Date(btwDate['start_date']), 'end': new Date(btwDate['end_date']) });
    for (let index in monthsBtw) {
      const val = data.findIndex(el => isSameMonth(new Date(monthsBtw[index]), new Date(el.month)) && isSameYear(new Date(monthsBtw[index]), new Date(el.month)));
      const element = val !== -1 ? data[val] : null;
      const date = new Date(monthsBtw[index]);
      const t = {
        month: date,
        label: format(date, "MMM '''").concat(format(date, 'yy')),
        target: element ? element.target : 0,
        booked: element ? element.booked : 0,
        delivered: element ? element.delivered : 0
      }
      temp.push(t);
    }
    this.data = temp.reverse();
    this.loaded = true;
  }
}
