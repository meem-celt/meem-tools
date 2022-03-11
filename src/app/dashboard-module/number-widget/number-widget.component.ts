import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth, startOfYear } from 'date-fns';
import { MixpanelService } from '../../_services/mixpanel.service';

@Component({
  selector: 'app-number-widget',
  templateUrl: './number-widget.component.html',
  styleUrls: ['./number-widget.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NumberWidgetComponent {
  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Target', value: 'target' },
    { label: 'In-System Booked', value: 'booked_revenue' },
    { label: 'Net Delivered', value: 'delivered_revenue' },
    { label: 'Gross Delivered', value: 'gross_delivered_revenue' }
  ]

  selectedMetric = this.dropdownMetrics[1];
  initialLoad: boolean = false;
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  currencyFormat: string;

  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'dimensions': [],
      'metrics': [this.selectedMetric.value, 'pipeline'],
    }
  }
  selectedMetricRevenue = '';
  pipelineRevenue = '';

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, private preference: PrefrencesService,
    private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef) {
    this.changeDateRange(false);
    this.getData();
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });

    // Set start and end dates
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
  }

  changeDateRange(isYearly) {
    if (isYearly) {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
    } else {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    }
    this.getData();
  }

  changeMetric(value) {
    this.selectedMetric = value;
    this.params.report_parameters.metrics = [this.selectedMetric.value, 'pipeline'];
    this.getData();
  }

  getData() {
    this.selectedMetricRevenue = '';
    this.pipelineRevenue = '';
    this.resultArrived = false;
    setTimeout(() => {
      this.startTime = new Date().getTime();
      this.apiService.getDashboardMetrics(this.params).subscribe(result => {
        if (result.length === 0) {
          this.resultEmpty = true;
        } else {
          if (typeof result === "object" && !Array.isArray(result) && result !== null) {
            result = [result];
          }
          this.resultEmpty = false;
          this.selectedMetricRevenue = result[0][this.selectedMetric.value + '__sum'];
          this.pipelineRevenue = result[0]['pipeline__sum'];
          if (Number(this.selectedMetricRevenue) >=0 && Number(this.pipelineRevenue) >= 0) {
            let max_currency = Math.max.apply(null, [this.selectedMetricRevenue, this.pipelineRevenue]);
            max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
            this.pipelineRevenue = Number(NumberFormat.nFormatter(this.pipelineRevenue, 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
            this.selectedMetricRevenue = Number(NumberFormat.nFormatter(this.selectedMetricRevenue, 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
          } else {
            this.selectedMetricRevenue = "0";
            this.pipelineRevenue = "0";
          }
        }
        this.initialLoad = true;
        this.resultArrived = true;
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent();
        this.cdr.detectChanges();
      });
    }, 500);
  }

  //Function for Mixpanel Tracking Widget Event
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated("Revenue:" + this.selectedMetric.label, false, this.startTime, this.endTime);
  }
}