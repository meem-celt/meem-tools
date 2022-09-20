import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { Utility } from 'src/app/_helper/utils';
import { toDate, addYears, differenceInMonths } from 'date-fns/esm';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'dashboard-scorecard-chart',
  templateUrl: './scorecard-chart.component.html'
})
export class ScorecardChartComponent implements OnChanges, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  decimalsFormat: number;
  mainValue: number;
  subValue: number;
  showSubValue: boolean;
  dataSubscription: Subscription;
  dataSubscription2: Subscription;
  isPercentage: boolean;
  subText: any;
  metricKeys: string[];
  subValueAllowed = false;
  subValueArrived = false;
  hideFooter: boolean = false;
  noShortForm: boolean = false;
  color: string = '#d8d8d8';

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
    
    this.isPercentage = this.cardData.chart_meta?.isPercentage? true : false;
    this.subText = this.cardData.chart_meta?.subText;
    this.hideFooter = this.cardData.chart_meta?.hideFooter || false;
    this.color = (this.cardData.colors?.length && this.cardData.colors?.[0]) || '#d8d8d8';
    this.noShortForm = this.cardData.chart_meta?.noShortForm || false;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.paramsChanged) {
      this.resultArrived = false;
      this.resultsArrivedEvent.emit(false);
      this.subValueAllowed = false;
      this.subValueArrived = false;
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
    let previousYearValue = 0;
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.metricKeys = this.cardData.metrics.map((metric: any) => metric.key + '__sum');
    if (this.cardData.chart_meta?.calculatedMetrics && Object.keys(this.cardData.chart_meta.calculatedMetrics).length) {
      this.metricKeys.unshift(Object.keys(this.cardData.chart_meta.calculatedMetrics)[0]);
    }
    let metricKey = this.metricKeys[0];
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe({ next: result => {
      if (result && result[0]) {
        result = result[0];
        currentYearValue = (result[metricKey] ? result[metricKey] : 0);
        this.mainValue = currentYearValue;
        if (this.subText?.key) {
          this.subValue = result[this.subText.key];
          this.showSubValue = true;
        } else if (this.subValueArrived) {
          this.setSubValue(currentYearValue, previousYearValue);
        }
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
    }, error: error => {
      this.resultsArrived(true);
    }});
    if (!this.subText?.key) {
      let subParams = Object.assign({}, this.params);
      let start_date = new Date(subParams.report_parameters.date_range.start_date);
      let end_date = new Date(subParams.report_parameters.date_range.end_date);
      if (differenceInMonths(end_date, start_date) + 1 <= 12) {
        this.subValueAllowed = true;
        subParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(addYears(new Date(start_date), -1))).split('T')[0];
        subParams.report_parameters.date_range.end_date = Utility.toISOLocal(toDate(addYears(new Date(end_date), -1))).split('T')[0];
        if (this.dataSubscription2) {
          this.dataSubscription2.unsubscribe();
        }
        this.dataSubscription2 = this.apiService.postBaseURL(this.cardData.dataURL.data.url, subParams).subscribe(result => {
          result.forEach((row: any) => {
            previousYearValue += row[metricKey] ? row[metricKey] : 0;
          });
          this.subValueArrived = true;
          if (this.resultArrived && !this.resultEmpty) {
            this.setSubValue(currentYearValue, previousYearValue);
          }
        });
      }
    }
  }

  setSubValue(currentYearValue: number, previousYearValue: number) {
    if (previousYearValue !== 0) {
      this.subValue = parseFloat((((currentYearValue - previousYearValue) / previousYearValue) * 100).toFixed(2));
    }
    this.showSubValue = previousYearValue !== 0 && (this.subValue === 0 || !!this.subValue);
    this.cdr.detectChanges();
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
    if (this.dataSubscription2) {
      this.dataSubscription2.unsubscribe();
    }
  }
}
