import { Component, Output, EventEmitter, Input, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { report_parameters, filters, channels_revnue_parameters } from '../sales-metric.model';
import { format, startOfMonth, startOfYear, toDate, sub } from 'date-fns/esm';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { firstValueFrom } from 'rxjs';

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
  dateRange;
  revenueParams;
  overallDateRange = { "start_date": '', "end_date": ''};
  currentMonthRange = { "start_date": format(startOfMonth(new Date()), 'yyyy-MM-dd'), "end_date": format(toDate(new Date()), 'yyyy-MM-dd') };
  currentYearRange = { "start_date": format(startOfYear(new Date()), 'yyyy-MM-dd'), "end_date": format(toDate(new Date()), 'yyyy-MM-dd') };
  revenueRangeArr = ["overallDateRange", "currentMonthRange", "currentYearRange"];
  channelRevenueData = { "overall": 0, "current_month": 0, "current_year": 0 };
  revenueDataLoaded = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private dataShare: DataShareService, 
    private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef) { }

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
          if (this.overallDateRange.start_date) {
            this.revenueParams.date_range = this.overallDateRange;
            this.getRevenueData(this.revenueParams, 'overall');
          } else {
            this.getFYStartEnd().then(() => {
              this.revenueParams.date_range = this.overallDateRange;
              this.getRevenueData(this.revenueParams, 'overall');  
            })
          }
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

  getFYStartEnd() {
    return firstValueFrom(this.service.getConstants()).then(result => {
      let fiscalYearStartDate = result.find(el => el['fiscal_year_start_date']) ? result.find(el => el['fiscal_year_start_date'])['fiscal_year_start_date'] : [];
      this.overallDateRange.end_date = fiscalYearStartDate.find(item => item.id === "end_date") ? fiscalYearStartDate.find(item => item.id === "end_date")["name"] : format(toDate(new Date()), 'yyyy-MM-dd');
      this.overallDateRange.start_date = fiscalYearStartDate.find(item => item.id === "start_date") ? fiscalYearStartDate.find(item => item.id === "start_date")["name"] : format(startOfYear(new Date()), 'yyyy-MM-dd');

      /* Subtract one year for previous financial year */
      this.overallDateRange.end_date = format(sub(new Date(this.overallDateRange.end_date), {years: 1}), 'yyyy-MM-dd');
      this.overallDateRange.start_date = format(sub(new Date(this.overallDateRange.start_date), {years: 1}), 'yyyy-MM-dd');
    })
  }

  toggleExpand() {
    this.expand = !this.expand;
    this.expandGraph.emit(this.expand);
  }

  getRevenueData(revenueParams, key) {
    this.startTime = new Date().getTime();
    let parameters = { "report_parameters": revenueParams };
    this.service.postSalesMonthlyMetric(parameters).subscribe({ next: res => {
      this.revenueDataLoaded = true;
      if (res && res[0] && res[0].delivered_revenue__sum) {
        this.channelRevenueData[key] = res[0].delivered_revenue__sum;
      }
      this.count++;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
      this.cdr.detectChanges();
    }, error: err => {this.count++; this.revenueDataLoaded = false;  return;}});
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
   this.mixpanelService.widgetUpdated('Revenue Summary', this.expand, this.startTime, this.endTime);
 }
}