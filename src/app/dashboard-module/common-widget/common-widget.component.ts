import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { addYears, toDate } from 'date-fns';
import { differenceInMonths } from 'date-fns/esm';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { MetricService } from 'src/app/_services/metric.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'dashboard-common-widget',
  templateUrl: './common-widget.component.html',
  styleUrls: ['./common-widget.component.scss']
})
export class CommonWidgetComponent implements OnInit, OnChanges, OnDestroy {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Output() loaded: EventEmitter<boolean> = new EventEmitter();
  @Input() config: any;
  @Input() globalFilter: any;
  @Input() globalFilterChanged: number;
  @Input() noGlobalFilter: boolean;
  @Input() optionsHeight = 196;
  @Input() mini = false;
  @Input() clickability = false;
  expanded = false;
  initialLoad = false;
  resultArrived = false;
  resultEmpty = false;
  formLoaded = false;
  height = 196;
  chartType: string;
  chartMetrics = [];
  data: any;
  bottomData: any;
  params: any;
  offset = 0;
  searchValue = '';
  formName: string;
  subFilter: any;
  tabs = [];
  tabIndex = 0;
  dataSubscription: Subscription;
  bottomDataSubscription: Subscription;
  download = 0;
  scrollApi: boolean;
  searchFields: string[];
  customChart = false;
  limit: number;

  constructor(private cdr: ChangeDetectorRef, private service: ApiService, private metricService: MetricService,
    private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.setInitialData();
    if (this.noGlobalFilter && (!this.config?.sub_filter || this.formLoaded)) {
      this.getData();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.globalFilter?.currentValue && (!this.config?.sub_filter || this.formLoaded)) {
      this.scrollApi = false;
      this.offset = 0;
      this.download = 0;
      this.getData();
    }
  }

  setInitialData() {
    if (!this.config.chart_type) {
      this.config.chart_type = 'Line';
    }
    if (this.config?.chart_type === 'ListPie') {
      this.customChart = true;
    }
    if (!this.config.height) {
      this.config.height = 1;
    }
    if (!this.config.width) {
      this.config.width = 1;
    }
    this.expanded = !!this.config.expanded;
    if (this.expanded) {
      this.height = (4 * this.optionsHeight) + 60;
    } else {
      this.height = (this.config.height * this.optionsHeight) + ((this.config.height - 1) * 20);
    }
    this.chartType = this.config.chart_type;
    this.formName = this.config?.sub_filter;
    this.limit = this.config?.limit ?? 20;
  }

  applyFilter(event: any) {
    this.subFilter = event;
    this.formLoaded = true;
    if (this.globalFilter || this.noGlobalFilter) {
      this.scrollApi = false;
      this.offset = 0;
      this.download = 0;
      this.getData();
    }
  }

  getData() {
    if (this.customChart) {
      this.resultsArrived(false);
      return;
    }
    let url = this.config.url ?? 'core/report/';
    let filter = {};
    if (this.globalFilter) {
      filter = { ...this.globalFilter };
    }
    if (this.subFilter) {
      filter = { ...filter, ...this.subFilter };
    }
    if (this.searchValue) {
      filter['search'] = {
        value: this.searchValue,
        searchFields: this.searchFields
      };
    }
    if (['Table'].includes(this.chartType) && !this.config.noPagination) {
      filter['pagination'] = {
        value: this.limit,
        offset: this.offset
      };
    }
    this.params = this.metricService.setParams(this.config, filter);
    this.resultArrived = false;
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.service.postBaseURL(url, this.params).subscribe({ next: result => {
      if (['Table'].includes(this.chartType) && !this.config.noPagination) {
        this.data = this.offset == 0 ? [...result.results] : [...this.data, ...result.results];
        if (result.recordsTotal > this.offset + this.limit) {
          this.offset += this.limit;
        } else {
          this.offset = -1;
        }
        this.scrollApi = false;
      } else {
        this.data = Array.isArray(result) ? [...result] : result;
      }
      if ((!this.data && this.data !== 0) || (Array.isArray(this.data) && !this.data.length) && !this.config?.showEmpty) {
        this.resultsArrived(true);
      } else {
        this.resultsArrived(false);
      }
    }, error: error => {
      if (this.config?.showEmpty) {
        this.data = [];
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
    }});
    this.getBottomData();
  }

  getBottomData() {
    if (!(this.chartType === 'Scorecard' && this.config?.bottomInfo) || this.mini) {
      return;
    }
    let start_date: Date;
    let end_date: Date;
    if (this.globalFilter) {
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
      start_date = new Date(this.globalFilter[timeLabel].split(',')[0]);
      end_date = new Date(this.globalFilter[timeLabel].split(',')[1]);
      if (differenceInMonths(end_date, start_date) >= 12) {
        return;
      }
    }
    let url = this.config.bottomInfo.url ?? 'core/report/';
    let bottomInfoConfig = { chart_type: 'Scorecard', ...this.config.bottomInfo };
    let filter = {};
    if (this.globalFilter) {
      filter = { ...this.globalFilter };
    }
    if (this.subFilter) {
      filter = { ...filter, ...this.subFilter };
    }
    let params = this.metricService.setParams(bottomInfoConfig, filter);
    if (this.globalFilter && !bottomInfoConfig?.metrics && url == 'core/report/') {
      params.reports.forEach((eachParams: any) => {
        if (eachParams?.report_parameters?.annotate && JSON.stringify(eachParams.report_parameters.annotate).includes('Previous')) {
          eachParams.report_parameters.date_range = {
            start_date: Utility.toISOLocal(toDate(addYears(new Date(start_date), -1))).split('T')[0],
            end_date: Utility.toISOLocal(toDate(addYears(new Date(end_date), -1))).split('T')[0]
          }
        }
      });
    }
    if (this.bottomDataSubscription) {
      this.bottomDataSubscription.unsubscribe();
    }
    this.bottomDataSubscription = this.service.postBaseURL(url, params).subscribe(result => {
      this.bottomData = Array.isArray(result) ? [...result] : result;
      this.cdr.detectChanges();
    });
  }

  resultsArrived(empty: boolean) {
    this.resultArrived = true;
    this.resultEmpty = empty;
    this.initialLoad = true;
    this.loaded.emit(true);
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

  search(event: string) {
    this.searchValue = event;
    this.offset = 0;
    this.download = 0;
    this.getData();
  }

  scroll() {
    if (this.offset != -1 && this.resultArrived && !this.config.noPagination) {
      this.scrollApi = true;
      this.download = 0;
      this.getData();
    }
  }

  downloadFile() {
    let url = this.config.url ?? 'core/report/';
    let filter = {};
    if (this.globalFilter) {
      filter = { ...this.globalFilter };
    }
    if (this.subFilter) {
      filter = { ...filter, ...this.subFilter };
    }
    filter['download'] = true;
    let params = this.metricService.setParams(this.config, filter);
    let downloadData = {
      title: this.config?.title ?? 'chart',
      url: url,
      data: params,
      noFormat: true
    };
    this.dataShare.showDownloadPopup(downloadData);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
