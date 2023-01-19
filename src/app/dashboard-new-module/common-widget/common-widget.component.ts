import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { addYears, toDate } from 'date-fns';
import { differenceInMonths } from 'date-fns/esm';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { MetricService } from 'src/app/_services/metric.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'dashboard-common-widget',
  templateUrl: './common-widget.component.html',
  styleUrls: ['./common-widget.component.scss']
})
export class CommonWidgetComponent implements OnInit, OnChanges {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() config: any;
  @Input() globalFilter: any;
  @Input() globalFilterChanged: number;
  @Input() recheck: number;
  expanded = false;
  initialLoad = false;
  resultArrived = false;
  resultEmpty = false;
  formLoaded = false;
  height = 196;
  chartType: string;
  chartMetrics = [];
  data: any;
  bottomData: number;
  params: any;
  timeDimension: string;
  searchValue = '';
  formName: string;
  subFilter: any;
  tabs = [];
  tabIndex = 0;
  dataSubscription: Subscription;
  bottomDataSubscription: Subscription;
  download = 0;

  constructor(private cdr: ChangeDetectorRef, private service: ApiService, private metricService: MetricService) { }

  ngOnInit(): void {
    if (!this.config.chart_type) {
      this.config.chart_type = 'Line';
    }
    if (!this.config.height) {
      this.config.height = 1;
    }
    if (!this.config.width) {
      this.config.width = 1;
    }
    if (this.expanded) {
      this.height = (4 * 196) + 60;
    } else {
      this.height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    }
    this.chartType = this.config.chart_type;
    this.formName = this.config?.sub_filter;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.globalFilter?.currentValue && (!this.formName || this.formLoaded)) {
      this.getData();
    }
    if (changes.recheck?.currentValue && !this.initialLoad) {
      this.resultArrived = false;
      setTimeout(() => {
        this.resultArrived = true;
        this.cdr.detectChanges();
      }, 250);
    }
  }

  applyFilter(event: any) {
    this.formLoaded = true;
    this.subFilter = event;
    this.getData();
  }

  getData() {
    let url = this.config.url ?? 'core/report/';
    let metricData = this.metricService.setParams(this.config, this.globalFilter, this.subFilter);
    this.params = {...metricData[0]};
    this.timeDimension = metricData[1];
    this.resultArrived = false;
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.service.postBaseURL(url, this.params).subscribe({ next: result => {
      this.data = Array.isArray(result) ? [...result] : result;
      if ((!this.data && this.data !== 0) || (Array.isArray(this.data) && !this.data.length)) {
        this.resultsArrived(true);
      } else {
        this.resultsArrived(false);
      }
    }, error: error => {
      this.resultsArrived(true);
    }});
    this.getBottomData();
  }

  getBottomData() {
    if (!this.globalFilter) {
      return;
    }
    let timeLabel: string;
    if (this.globalFilter.hasOwnProperty('MonthRange')) {
      timeLabel = 'MonthRange';
    } else if (this.globalFilter.hasOwnProperty('YearRange')) {
      timeLabel = 'YearRange';
    } else if (this.globalFilter.hasOwnProperty('DayRange')) {
      timeLabel = 'DayRange';
    }
    if (!(timeLabel && this.globalFilter[timeLabel])) {
      return;
    }
    let start_date = new Date(this.globalFilter[timeLabel].split(',')[0]);
    let end_date = new Date(this.globalFilter[timeLabel].split(',')[1]);
    if (!(this.chartType === 'Scorecard' && this.config?.bottomInfo && differenceInMonths(end_date, start_date) < 12)) {
      return;
    }
    let url = this.config.bottomInfo.url ?? 'core/report/';
    let bottomInfoConfig = { chart_type: 'Scorecard', ...this.config.bottomInfo };
    let metricData = this.metricService.setParams(bottomInfoConfig, this.globalFilter, this.subFilter);
    let params = {...metricData[0]};
    if (!bottomInfoConfig?.metrics && url == 'core/report/') {
      if (params.reports.find((el: any) => el.report_template.template_name.includes('Previous'))) {
        params.reports.find((el: any) => el.report_template.template_name.includes('Previous')).report_parameters.date_range = {
          start_date: Utility.toISOLocal(toDate(addYears(new Date(start_date), -1))).split('T')[0],
          end_date: Utility.toISOLocal(toDate(addYears(new Date(end_date), -1))).split('T')[0]
        }
      } else {
        params.reports[1].report_parameters.date_range = {
          start_date: Utility.toISOLocal(toDate(addYears(new Date(start_date), -1))).split('T')[0],
          end_date: Utility.toISOLocal(toDate(addYears(new Date(end_date), -1))).split('T')[0]
        }
      }
    }
    if (this.bottomDataSubscription) {
      this.bottomDataSubscription.unsubscribe();
    }
    this.bottomDataSubscription = this.service.postBaseURL(url, params).subscribe(result => {
      this.bottomData = Array.isArray(result) ? [...result] : result;
    });
  }

  resultsArrived(empty: boolean) {
    this.resultArrived = true;
    this.resultEmpty = empty;
    this.initialLoad = true;
    this.cdr.detectChanges();
  }

  expand() {
    this.expandEmit.emit(true);
    if (!this.expanded) {
      this.height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    } else {
      this.height = (4 * 196) + 60;
    }
    this.expanded = !this.expanded;
    this.cdr.detectChanges();
  }

  emitFunction(name: string, event: boolean) {
    this[name] = event;
    this.cdr.detectChanges();
  }

  switchChart(chartType: string) {
    this.resultArrived = false;
    this.chartMetrics = [];
    this.chartType = chartType;
    this.config = { ...this.config, chart_type: chartType };
    setTimeout(() => {
      this.resultArrived = true;
      this.cdr.detectChanges();
    }, 250);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
