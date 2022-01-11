import { Component, OnInit } from '@angular/core';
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
  animations: [topHalfLoadingAnimation]
})
export class FillRateWidgetComponent implements OnInit {
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  initialLoad: boolean = false;

  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'dimensions': [
        'dimension__name',
        'month'
      ],
      'dimension_filters': [],
      'metrics': [],
    }
  };
  rate = 0;
  updatedTimeStamp = new Date();
  dropdownOptions = [];
  selectedOption = {};
  
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService,
    private mixpanelService: MixpanelService,
    private preferences: PrefrencesService) { }

  ngOnInit() {
    this.getMetricOptions();
  }

  async getMetricOptions() {
    await this.preferences.getPreferences().toPromise().then(result => {
      const fillRate = result.findIndex(x => x['name'] === "dimension_wise_fill_rate_args");
      const ecpm = result.findIndex(x => x['name'] === "dimension_wise_ecpm_args");

      if (result[fillRate] && result[ecpm]) {
        let fillRateValues = result[fillRate]['value'];
        let ecpmValues = result[ecpm]['value'];
        let fillRateOption = { name: 'Fill Rate', value: 'fillRate', dropdown: Object.keys(fillRateValues) };
        let ecpmOption = { name: 'eCPM', value: 'ecpm', dropdown: Object.keys(ecpmValues) };
        this.dropdownOptions.push(fillRateOption);
        this.dropdownOptions.push(ecpmOption);

        Object.keys(fillRateValues).forEach(key => {
          if (fillRateValues[key]['default']) {
            this.selectedOption['option'] = fillRateOption;
            this.selectedOption['subOption'] = key;
          }
        });
        Object.keys(ecpmValues).forEach(key => {
          if (ecpmValues[key]['default']) {
            this.selectedOption['option'] = ecpmOption;
            this.selectedOption['subOption'] = key;
          }
        });
      }
    });
    this.changeDateRange(false);
  }

  changeDateRange(isYearly: boolean) {
    if (isYearly) {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
    } else {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    }
    this.getData();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.params.report_parameters.metrics = [this.selectedOption['option']['value']];
    this.params.report_parameters.dimension_filters = [{
      filters: [
        {
          include: true,
          field: 'dimension__name',
          operator_string: '=',
          value: [this.selectedOption['subOption']]
        }
      ]
    }];
    this.resultArrived = false;
    this.rate = 0;
    this.apiService.getFillRateMetrics(this.params).subscribe(result => {
      if (Array.isArray(result) && result.length === 0) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
        result = result[0];
        let key = this.selectedOption['option']['value'] + '__sum';
        if (result[key]) {
          this.rate = result[key];
        } else {
          this.rate = 0;
        }
      }
      this.initialLoad = true;
      this.resultArrived = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });

    this.apiService.getFillRateUpdatedTime().subscribe(result => {
      if (result && result.results.length > 0 && 'modified_date' in result.results[0]) {
        this.resultEmpty = false;
        this.updatedTimeStamp = new Date(result.results[0].modified_date);
      } else {
        this.resultEmpty = true;
      }
    });
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    let name = this.selectedOption['option']['name'] + ' - ' + this.selectedOption['subOption'];
    this.mixpanelService.widgetUpdated(name, false, this.startTime, this.endTime);
  }
}
