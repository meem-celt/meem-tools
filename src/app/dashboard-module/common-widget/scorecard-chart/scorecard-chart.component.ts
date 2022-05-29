import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { toDate, addYears, differenceInMonths } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'dashboard-scorecard-chart',
  templateUrl: './scorecard-chart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScorecardChartComponent implements OnInit, OnChanges, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() globalFilterMixpanel: any;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  mainValue: string;
  subValue: number | string;
  showSubValue: boolean;
  dataSubscription: Subscription;
  dataSubscription2: Subscription;
  isPercentage: boolean;
  subText: any;
  metricKeys: string[];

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
    });
    if (this.cardData.chart_meta?.isPercentage) {
      this.isPercentage = true;
    }
    if (this.cardData.chart_meta?.subText) {
      this.subText = this.cardData.chart_meta.subText;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.paramsChanged) {
      this.resultArrived = false;
      this.resultsArrivedEvent.emit(false);
      if (this.params.report_parameters.date_range.end_date) {
        this.getData();
      }
    }
  }

  getData() {
    this.startTime = new Date().getTime();
    this.subValue = 0;
    this.showSubValue = false;
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    let currentYearValue = 0;
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.metricKeys = this.cardData.metrics.map((metric: any) => metric.key + '__sum');
    let metricKey = this.metricKeys[0];
    if (this.cardData.chart_meta?.calculatedMetrics && Object.keys(this.cardData.chart_meta.calculatedMetrics).length) {
      this.metricKeys = [];
      this.metricKeys.push(Object.keys(this.cardData.chart_meta.calculatedMetrics)[0]);
    }
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe(result => {
      if (result && result[0]) {
        result = result[0];
        currentYearValue = (result[metricKey] ? result[metricKey] : 0);
        if (this.metricKeys.length == 2) {
          let value = NumberFormat.nFormatter(result[this.metricKeys[1]], 2, this.currencyFormat);
          this.subValue = value['value'] + ' ' + value['symbol'];
          this.showSubValue = true;
        }
        let value = NumberFormat.nFormatter(currentYearValue, 2, this.currencyFormat);
        this.mainValue = value['value'] + ' ' + value['symbol'];
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
    }, error => {
      this.resultsArrived(true);
    });
    if (this.metricKeys.length == 1) {
      let subParams = Object.assign({}, this.params);
      let start_date = new Date(subParams.report_parameters.date_range.start_date);
      let end_date = new Date(subParams.report_parameters.date_range.end_date);
      if (differenceInMonths(end_date, start_date) + 1 <= 12) {
        let previousYearValue = 0;
        subParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(addYears(new Date(start_date), -1))).split('T')[0];
        subParams.report_parameters.date_range.end_date = Utility.toISOLocal(toDate(addYears(new Date(end_date), -1))).split('T')[0];
        if (this.dataSubscription2) {
          this.dataSubscription2.unsubscribe();
        }
        this.dataSubscription2 = this.apiService.postBaseURL(this.cardData.dataURL.data.url, subParams).subscribe(result => {
          result.forEach((row: any) => {
            previousYearValue += row[metricKey] ? row[metricKey] : 0;
          });
          if (previousYearValue !== 0) {
            this.subValue = parseFloat((((currentYearValue - previousYearValue) / previousYearValue) * 100).toFixed(2));
          }
          this.showSubValue = previousYearValue !== 0 && (this.subValue === 0 || !!this.subValue);
          this.cdr.detectChanges();
        });
      }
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
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime, this.globalFilterMixpanel);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    if (this.dataSubscription2) {
      this.dataSubscription2.unsubscribe();
    }
  }
}
