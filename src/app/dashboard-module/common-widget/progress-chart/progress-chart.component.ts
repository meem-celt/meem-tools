import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'dashboard-progress-chart',
  templateUrl: './progress-chart.component.html',
  styleUrls: ['./progress-chart.component.scss']
})
export class ProgressChartComponent implements OnInit, OnChanges, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  @Input() externalData: any[];
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  decimalsFormat: number;
  dataSubscription: Subscription;
  metricKeys: string[];
  values: any[];
  maxValue: number;
  barKey: string;
  colors: string[];
  mini: boolean;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, 
    private preference: PrefrencesService, 
    private mixpanelService: MixpanelService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
    this.colors = [...this.cardData.colors];
    this.mini = this.cardData.chart_meta?.mini;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.paramsChanged) {
      this.resultArrived = false;
      this.resultsArrivedEvent.emit(false);
      if (this.params.report_parameters.date_range.end_date) {
        this.getData();
      }
    }
    if (changes.externalData) {
      this.setData(this.externalData);
    }
  }

  getData() {
    this.startTime = new Date().getTime();
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe(result => {
      this.setData(result);
    }, error => {
      this.resultsArrived(true);
    });
  }

  setData(result: any) {
    console.log(result);
    if (result?.length) {
      result = result[0];
      this.values = [];
      this.cardData.metrics.forEach((metric: any) => {
        this.values.push({ key: metric.key, name: metric.name, value: (result[metric.key + '__sum'] ? result[metric.key + '__sum'] : 0) });
      });
      this.maxValue = Math.max(...this.values.map(value => value.value));
      this.values.forEach((value: any) => {
        value['width'] = value.value && this.maxValue ? ((value.value / this.maxValue) * 100) : 0;
      });
      this.resultsArrived(false);
    } else {
      this.resultsArrived(true);
    }
  }

  resultsArrived(empty: boolean) {
    this.resultEmpty = empty;
    this.emptyEvent.emit(empty);
    this.resultArrived = true;
    this.resultsArrivedEvent.emit(true);
    this.loadedEvent.emit(true);
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
    this.cdr.detectChanges();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime, this.filtersMixpanel);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
