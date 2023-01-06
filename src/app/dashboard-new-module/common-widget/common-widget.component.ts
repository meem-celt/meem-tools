import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { MetricService } from 'src/app/_services/metric.service';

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
  params: any;
  timeDimension: string;
  searchValue = '';
  formName: string;
  subFilter: any;
  tabs = [];
  tabIndex = 0;
  dataSubscription: Subscription;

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
    this.height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    this.chartType = this.config.chart_type;
    this.formName = this.config?.sub_filter;
    let cardType: string;
    if (this.config.height == 2 && this.config.width == 2) {
      cardType == 'A1';
    } else if (this.config.height == 1 && this.config.width == 2) {
      cardType == 'A1H';
    } else if (this.config.height == 2 && this.config.width == 1) {
      cardType == 'A1V';
    } else {
      cardType == 'A3';
    }
    this.config['card_type_name'] = cardType;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.globalFilter && (!this.formName || this.formLoaded)) {
      if (this.globalFilter && (this.globalFilter.hasOwnProperty('MonthRange') || this.globalFilter.hasOwnProperty('YearRange'))) {
        this.getData();
      }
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
    this.params = url == 'core/report/' ? [...metricData[0]] : {...metricData[0]};
    this.timeDimension = metricData[1];
    this.resultArrived = false;
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.service.postBaseURL(url, url == 'core/report/' ? { reports: [...this.params] } : this.params).subscribe({ next: result => {
      this.data = Array.isArray(result) ? [...result] : result;
      if ((!this.data && this.data !== 0) || (Array.isArray(this.data) && !this.data.length)) {
        this.resultsArrived(true);
      } else {
        this.resultsArrived(false);
      }
    }, error: error => {
      this.resultsArrived(true);
    }});
  }

  resultsArrived(empty: boolean) {
    this.resultArrived = true;
    this.resultEmpty = empty;
    this.initialLoad = true;
    this.cdr.detectChanges();
  }

  expand() {
    this.expandEmit.emit(true);
    if (this.expanded) {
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
    this.initialLoad = false;
    this.resultArrived = false;
    this.resultEmpty = false;
    this.chartMetrics = [];
    this.chartType = chartType;
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
