import { Component, Input, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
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
export class ScorecardChartComponent implements OnChanges {
  @Input() cardData: any;
  currencyFormat: string;
  decimalsFormat: number;
  mainValue: number;
  subValue: number;
  showSubValue: boolean;
  isPercentage: boolean;
  subText: any;
  metricKeys: string[];
  hideFooter = false;
  noShortForm = false;
  color = '#d8d8d8';

  constructor(private apiService: ApiService, 
    private preference: PrefrencesService, 
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
    
    this.isPercentage = this.cardData?.isPercentage;
    this.subText = this.cardData?.subText;
    this.hideFooter = this.cardData?.hideFooter;
    this.color = (this.cardData.colors?.length && this.cardData.colors?.[0]) || '#d8d8d8';
    this.noShortForm = this.cardData?.noShortForm;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data) {
      this.getData();
    }
  }

  getData() {
    // this.subValue = 0;
    // this.showSubValue = false;
    // let currentYearValue = 0;
    // let previousYearValue = 0;
    // let metricKey = this.cardData.metrics[0].key + '__sum';
    // if (this.cardData?.calculatedMetrics?.length) {
    //   metricKey = this.cardData.calculatedMetrics[0]['name'];
    // }
    // this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe({ next: result => {
    //   if (result && result[0]) {
    //     result = result[0];
    //     currentYearValue = (result[metricKey] ? result[metricKey] : 0);
    //     this.mainValue = currentYearValue;
    //     if (this.subText?.key) {
    //       this.subValue = result[this.subText.key];
    //       this.showSubValue = true;
    //     } else if (this.subValueArrived) {
    //       this.setSubValue(currentYearValue, previousYearValue);
    //     }
    //     this.resultsArrived(false);
    //   } else {
    //     this.resultsArrived(true);
    //   }
    // }, error: error => {
    //   this.resultsArrived(true);
    // }});
    // if (!this.subText?.key) {
    //   let subParams = Object.assign({}, this.params);
    //   let start_date = new Date(subParams.report_parameters.date_range.start_date);
    //   let end_date = new Date(subParams.report_parameters.date_range.end_date);
    //   if (differenceInMonths(end_date, start_date) + 1 <= 12) {
    //     this.subValueAllowed = true;
    //     subParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(addYears(new Date(start_date), -1))).split('T')[0];
    //     subParams.report_parameters.date_range.end_date = Utility.toISOLocal(toDate(addYears(new Date(end_date), -1))).split('T')[0];
    //     if (this.dataSubscription2) {
    //       this.dataSubscription2.unsubscribe();
    //     }
    //     this.dataSubscription2 = this.apiService.postBaseURL(this.cardData.dataURL.data.url, subParams).subscribe(result => {
    //       result.forEach((row: any) => {
    //         previousYearValue += row[metricKey] ? row[metricKey] : 0;
    //       });
    //       this.subValueArrived = true;
    //       if (this.resultArrived && !this.resultEmpty) {
    //         this.setSubValue(currentYearValue, previousYearValue);
    //       }
    //     });
    //   }
    // }
  }

  setSubValue(currentYearValue: number, previousYearValue: number) {
    if (previousYearValue !== 0) {
      this.subValue = parseFloat((((currentYearValue - previousYearValue) / previousYearValue) * 100).toFixed(2));
    }
    this.showSubValue = previousYearValue !== 0 && (this.subValue === 0 || !!this.subValue);
    this.cdr.detectChanges();
  }
}
