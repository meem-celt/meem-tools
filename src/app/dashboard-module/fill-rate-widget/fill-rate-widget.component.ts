import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { ApiService } from '../../_services/api.service';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth, startOfYear } from 'date-fns';
import { MixpanelService } from '../../_services/mixpanel.service';
import { PrefrencesService } from '../../_services/preferences.service';

@Component({
  selector: 'app-fill-rate-widget',
  templateUrl: './fill-rate-widget.component.html',
  styleUrls: ['./fill-rate-widget.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FillRateWidgetComponent implements OnInit {
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  initialLoad: boolean = false;

  isYearly = false;
  params = {
    "report_parameters": {
      "time_dimension": "monthly",
      "date_range": {
        "start_date": "2021-01-01",
        "end_date": "2021-12-31"
      },
      "dimensions": [
        "dimension__name"
      ],
      "metrics": [],
      "dimension_filters": [],
      "calculated_metrics": {}
    }
  }
  rate = 0;
  updatedTimeStamp = new Date();
  dropdownOptions = [];
  selectedOption = {};
  dropdownDisabled = false;
  fiscalYearStartDate = [];

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService,
    private mixpanelService: MixpanelService,
    private preferences: PrefrencesService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.getMetricOptions();
    this.getFYStartEnd();
  }

  async getMetricOptions() {
    await this.preferences.getPreferences().toPromise().then(result => {
      const fillRate = result.findIndex(x => x['name'] === "dimension_wise_fill_rate_args");
      const ecpm = result.findIndex(x => x['name'] === "dimension_wise_ecpm_args");
      if (result[fillRate] && (typeof result[fillRate]['value'] == 'object' ? Object.keys(result[fillRate]['value']).length > 0 : result[fillRate]['value'])) {
        let fillRateValues = result[fillRate]['value'];
        let fillRateOption = { name: 'Fill Rate', value: 'fillRate', dropdown: [...Object.keys(fillRateValues)] };
        this.dropdownOptions.push(fillRateOption);
        Object.keys(fillRateValues).forEach(key => {
          if (fillRateValues[key]['default']) {
            this.selectedOption['option'] = fillRateOption;
            this.selectedOption['subOption'] = key;
          }
        });
      }
      if (result[ecpm] && (typeof result[ecpm]['value'] == 'object' ? Object.keys(result[ecpm]['value']).length > 0 : result[ecpm]['value'])) {
        let ecpmValues = result[ecpm]['value'];
        let ecpmOption = { name: 'eCPM', value: 'ecpm', dropdown: [...Object.keys(ecpmValues)] };
        this.dropdownOptions.push(ecpmOption);
        Object.keys(ecpmValues).forEach(key => {
          if (ecpmValues[key]['default']) {
            this.selectedOption['option'] = ecpmOption;
            this.selectedOption['subOption'] = key;
          }
        });
      }
      if (Object.keys(this.selectedOption).length == 0) {
        this.selectedOption['option'] = { name: 'Fill Rate', value: 'fillRate', dropdown: ['Overall'] };
        this.selectedOption['subOption'] = 'Overall';
        this.dropdownDisabled = true;
      }
    });
    this.getData();
  }

  getFYStartEnd() {
    this.apiService.getConstants().subscribe(result => {
      let item = result.find(el => el['fiscal_year_start_date']) ? result.find(el => el['fiscal_year_start_date'])['fiscal_year_start_date'] : [];
      this.fiscalYearStartDate = item;
    })
  }

  changeDateRange(isYearly: boolean) {
    this.isYearly = isYearly;
    this.getData();
  }

  setParams() {
    this.params['report_parameters']['dimension_filters'] = [];
    if (this.selectedOption['option']['value'] === "fillRate") {
      this.params['report_parameters']['metrics'] = ["fill_rate_impressions", "inventory"];
      this.params['report_parameters']['calculated_metrics'] = {
        "fill_rate": "data.apply(lambda row: min(1, row.fill_rate_impressions__sum/row.inventory__sum) * 100 if row.inventory__sum > 0 else 0, axis = 1)",
      }
    } else {
      this.params['report_parameters']['metrics'] = ["delivered_revenue", "ecpm_impressions"];
      this.params['report_parameters']['calculated_metrics'] = {
        "eCPM": "data.apply(lambda row: ((row.delivered_revenue__sum * 1000) / row.ecpm_impressions__sum) if row.ecpm_impressions__sum > 0 else 0, axis = 1)"
      }
    }
    if (this.selectedOption['subOption'] == 'Overall') {
      let dimensionFilter = {
        "filters": [
          { "include": true, "field": "dimension__name", "operator_string": "=", "value": null }
        ]
      }
      this.params['report_parameters']['dimension_filters'].push(dimensionFilter);
    } else {
      let dimensionFilter = {
        "filters": [
          { "include": true, "field": "dimension__name", "operator_string": "=", "value": this.selectedOption['subOption'] }
        ]
      }
      this.params['report_parameters']['dimension_filters'].push(dimensionFilter);
    }
    if (this.isYearly) {
      this.params['report_parameters']['time_dimension'] = "year";
      this.params.report_parameters.date_range.end_date = this.fiscalYearStartDate.find(item => item.id === "end_date") ? this.fiscalYearStartDate.find(item => item.id === "end_date")["name"] : new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = this.fiscalYearStartDate.find(item => item.id === "start_date") ? this.fiscalYearStartDate.find(item => item.id === "start_date")["name"] : Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
    } else {
      this.params['report_parameters']['time_dimension'] = "monthly";
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    }
  }

  getData() {
    this.startTime = new Date().getTime();
    this.setParams();
    this.resultArrived = false;
    this.rate = 0;
    this.apiService.getFillRateMetrics(this.params).toPromise().then(result => {
      if (result.length > 0) {
        if (this.selectedOption['option']['value'] === 'fillRate') {
          this.rate = result.reduce((a, b) => a + b['fill_rate'], 0);
        } else {
          this.rate = result.reduce((a, b) => a + b['eCPM'], 0);
        }

        // If result, get updated timestamp.
        let timestampParams = '?fields=modified_date,' + this.selectedOption['option']['value'];
        if (this.selectedOption['subOption'] == 'Overall') {
          timestampParams += '&dimension__isnull=true';
        } else {
          timestampParams += '&dimension__name__iexact=' + this.selectedOption['subOption'];
        }
        timestampParams += '&month=' + Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];

        this.apiService.getFillRateTimestamp(timestampParams).toPromise().then(result => {
          if (result && result.results && result.results.length > 0) {
            this.updatedTimeStamp = new Date(result.results[0].modified_date);
            this.resultEmpty = false;
          } else {
            this.resultEmpty = true;
          }
          this.getDataUtilities();
        })
      } else {
        this.resultEmpty = true;
        this.getDataUtilities();
      }
    });
  }

  getDataUtilities() {
    this.initialLoad = true;
    this.resultArrived = true;
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
    this.cdr.detectChanges();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    let name = this.selectedOption['option']['name'] + ' - ' + this.selectedOption['subOption'];
    this.mixpanelService.widgetUpdated(name, false, this.startTime, this.endTime);
  }
}
