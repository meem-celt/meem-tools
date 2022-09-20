import { Component, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { addMonths, subMonths, format, eachMonthOfInterval, isSameMonth, isSameYear, startOfMonth, endOfMonth } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
@Component({
  selector: 'app-channels-revenue-graph',
  templateUrl: './channels-revenue-graph.component.html',
  styleUrls: ['./channels-revenue-graph.component.scss']
})
export class ChannelsRevenueGraphComponent {
  @Input() data: any;
  @Output() public action = new EventEmitter<string>();
  @Input() expand = false;
  @Input() params;
  currentMonth = true;
  currentMidDate = new Date();
  previousMidDate = subMonths(new Date(), 7);
  nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);;
  previousAction: String;
  constructor(private dataShare: DataShareService, private service: ApiService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.expand && changes.expand.currentValue !== undefined) {
      this.data = [];
      this.overallGraph(this.currentMidDate);
    }
  }

  loadData(event) {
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
    this.params.report_parameters.date_range = this.getOverallDates(date);
    this.service.postSalesMonthlyMetric(this.params).subscribe(result => {
      let temp = [];
      result.forEach(element => {
        const date = new Date(element.monthly);
        const t = {
          month: date,
          label: format(date, "MMM '''").concat(format(date, 'yy')),
          target: element.target__sum,
          booked: element.booked_revenue__sum,
          delivered: element.delivered_revenue__sum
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
  }
}