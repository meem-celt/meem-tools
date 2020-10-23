import { AfterViewInit, ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { addMonths, subMonths, format, eachMonthOfInterval, isSameMonth, isSameYear, startOfMonth, endOfMonth, isBefore, isAfter, parse } from 'date-fns';
import { RevenueGraphData } from '../revenue.component';
import { ApiService } from 'src/app/_services/api.service';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'app-overall',
  templateUrl: './overall.component.html',
  styleUrls: ['./overall.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class OverallComponent implements OnChanges, AfterViewInit {
  @Input() expand: boolean;

  data: RevenueGraphData[];
  today = new Date();
  currentMonth = true;
  currentMidDate = new Date();
  previousMidDate = subMonths(new Date(), 7);
  nextMidDate: any;
  previousAction: String;
  loaded = false;
  initial_date = new Date('01-01-2016');

  constructor(private api: ApiService,
    private preference: PrefrencesService,
    private cdr: ChangeDetectorRef) {
    // this.overallGraph(this.currentMidDate);
    // this.reset();
    this.preference.getPreferences().subscribe(val => {
      const index = val.findIndex(el => el['name'] === 'initial_data_date');
      if (index > -1) {
        this.initial_date = parse(val[index]['value'], "dd-MM-yyyy", new Date());
      }
    });
  }

  ngAfterViewInit() {
    this.nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);
    this.cdr.detectChanges();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.expand && changes.expand.currentValue !== undefined) {
      this.data = [];
      this.requestData(this.currentMidDate);
    }
  }

  reset() {
    this.currentMidDate = new Date();
    this.requestData(this.currentMidDate);
  }

  getOverallDates(month) {
    const start_date = subMonths(new Date(month), this.expand ? 12 : 4);
    const end_date = addMonths(new Date(month), this.expand ? 3 : 3);
    return {
      "start_date": format(startOfMonth(start_date), 'yyyy-MM-dd'),
      "end_date": format(endOfMonth(end_date), 'yyyy-MM-dd')
    }
  }

  nav(event) {
    this.previousAction = event.action;
    this.currentMidDate = new Date(event.date);
    this.requestData(this.currentMidDate);
  }

  getFormatedData(dateRange, data) {
    let temp = [];
    const monthsBtw = eachMonthOfInterval({ 'start': new Date(dateRange['start_date']), 'end': new Date(dateRange['end_date']) });
    for (let index in monthsBtw) {
      const val = data.findIndex(el => isSameMonth(new Date(monthsBtw[index]), new Date(el.monthly)) && isSameYear(new Date(monthsBtw[index]), new Date(el.monthly)));
      const element = val !== -1 ? data[val] : null;
      const date = new Date(monthsBtw[index]);
      const t = {
        month: date,
        label: format(date, "MMM '''").concat(format(date, 'yy')),
        target: element ? element.target__sum : 0,
        booked: element ? element.bookedRevenue__sum : 0,
        delivered: element ? element.deliveredRevenue__sum : 0,
        isEmpty: element == null ? true : false
      }
      temp.push(t);
    }
    return temp.reverse();
  }

  requestData(date) {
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
      this.data = this.getFormatedData(dateRange, result);
      if (result.length > 0) {
        if (result[0] && !isSameMonth(new Date(dateRange['end_date']), new Date(result[0]['monthly'])) && isAfter(new Date(dateRange['end_date']), new Date())
            && (this.previousAction === 'right' || this.previousAction == undefined) && isAfter(new Date(this.data[0]['month']), new Date())) {
          this.nextMidDate = null;
        } else {
          this.nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);
        }
        if (result[result.length - 1] && !isSameMonth(new Date(dateRange['start_date']), new Date(result[result.length - 1]['monthly']))
            && (this.previousAction === 'left' || this.previousAction == undefined) && isBefore(new Date(this.data[this.data.length - 1]['month']), this.initial_date)) {
          this.previousMidDate = null;
        } else {
          this.previousMidDate = subMonths(this.currentMidDate, this.expand ? 14 : 7);
        }
      } else {
        if (this.previousAction == 'left' && isBefore(new Date(this.data[this.data.length - 1]['month']), this.initial_date)) {
          this.previousMidDate = null;
        } else {
          this.previousMidDate = subMonths(this.currentMidDate, this.expand ? 14 : 7);
        }
        if ((this.previousAction == 'right' || this.previousAction == undefined) && isAfter(new Date(this.data[0]['month']), new Date())) {
          this.nextMidDate = null;
        } else {
          this.nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);
        }
      }
    });
  }
}