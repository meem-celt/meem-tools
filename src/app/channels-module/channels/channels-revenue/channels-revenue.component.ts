import { Component, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { report_parameters, filters, channels_revnue_parameters } from '../sales-metric.model';
import { format, startOfMonth, startOfYear, toDate } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-channels-revenue',
  templateUrl: './channels-revenue.component.html',
  styleUrls: ['./channels-revenue.component.scss']
})
export class ChannelsRevenueComponent {
  @Input() id;
  @Input() field;
  @Input() channelDimension;
  @Output() public expandGraph = new EventEmitter<boolean>();
  currentMonth;
  currentYear;
  expand: boolean = false;
  data = [];
  dataExpand: any;
  salesPersonMetric: report_parameters;
  filters: filters;
  currentMidDate = new Date();
  params;
  end = 2;
  count = 0;
  startDate = '2016-01-01';
  dateRange;
  revenueParams;
  overallDateRange = { "start_date": '2016-01-01', "end_date": format(toDate(new Date()), 'yyyy-MM-dd') };
  currentMonthRange = { "start_date": format(startOfMonth(new Date()), 'yyyy-MM-dd'), "end_date": format(toDate(new Date()), 'yyyy-MM-dd') };
  currentYearRange = { "start_date": format(startOfYear(new Date()), 'yyyy-MM-dd'), "end_date": format(toDate(new Date()), 'yyyy-MM-dd') };
  revenueRangeArr = ["overallDateRange", "currentMonthRange", "currentYearRange"];
  channelRevenueData = { "overall": 0, "current_month": 0, "current_year": 0 };
  revenueDataLoaded = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private dataShare: DataShareService, private mixpanelService: MixpanelService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.filters = new filters();
      this.filters.field = this.field;
      this.filters.value = this.id;
      this.salesPersonMetric = new report_parameters();
      this.salesPersonMetric.dimension_filters[0].filters[0] = this.filters;
      this.currentYear = this.dataShare.getCurrentMonthAndYear().currentYear;
      this.currentMonth = (this.dataShare.getCurrentMonthAndYear().currentMonth);
      this.params = { "report_parameters": this.salesPersonMetric };
      this.revenueParams = new channels_revnue_parameters();
      this.revenueParams.dimensions = [this.channelDimension];
      this.revenueParams.dimension_filters[0].filters[0].value = this.id;
      this.revenueParams.dimension_filters[0].filters[0]['field'] = this.channelDimension;

      this.revenueRangeArr.some(element => {
        if (element === 'overallDateRange') {
          this.revenueParams.date_range = this.overallDateRange;
          this.getRevenueData(this.revenueParams, 'overall');
        } else if (element === 'currentMonthRange') {
          this.revenueParams.date_range = this.currentMonthRange;
          this.getRevenueData(this.revenueParams, 'current_month');
        } else {
          this.revenueParams.date_range = this.currentYearRange;
           this.getRevenueData(this.revenueParams, 'current_year');
        }
      }); 
    }
  }

  toggleExpand() {
    this.expand = !this.expand;
    this.expandGraph.emit(this.expand);
  }

  getRevenueData(revenueParams, key) {
    this.startTime = new Date().getTime();
    let parameters = { "report_parameters": revenueParams };
    this.service.postSalesMonthlyMetric(parameters).subscribe(res => {
      this.revenueDataLoaded = true;
      if (res && res[0] && res[0].delivered_revenue__sum) {
        this.channelRevenueData[key] = res[0].delivered_revenue__sum;
      }
      this.count++;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    }, err => {this.count++; this.revenueDataLoaded = false;  return;});
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
   this.mixpanelService.widgetUpdated('Revenue Summary', this.expand, this.startTime, this.endTime);
 }
}