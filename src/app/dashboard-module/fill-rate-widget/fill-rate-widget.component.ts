import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { ApiService } from '../../_services/api.service';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth } from 'date-fns';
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
  params = '';
  rate = 0;
  updatedTimeStamp = new Date();
  dropdownOptions = [];
  selectedOption = {};
  dropdownDisabled = false;
  
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService,
    private mixpanelService: MixpanelService,
    private preferences: PrefrencesService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.getMetricOptions();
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

  changeDateRange(isYearly: boolean) {
    this.isYearly = isYearly;
    this.getData();
  }

  setParams() {
    this.params = '?fields=modified_date,' + this.selectedOption['option']['value'];
    if (this.selectedOption['subOption'] == 'Overall') {
      this.params += '&dimension__isnull=true';
    } else {
      this.params += '&dimension__name__iexact=' + this.selectedOption['subOption'];
    }
    if (this.isYearly) {
      this.params += '&month=' + Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    } else {
      this.params += '&month=' + Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    }
  }

  getData() {
    this.startTime = new Date().getTime();
    this.setParams();
    this.resultArrived = false;
    this.rate = 0;
    this.apiService.getFillRateMetrics(this.params).subscribe(result => {
      if (result && result.results && result.results.length > 0) {
        this.resultEmpty = false;
        result = result.results[0];
        if (result[this.selectedOption['option']['value']]) {
          this.rate = result[this.selectedOption['option']['value']];
        } else {
          this.rate = 0;
        }
        this.updatedTimeStamp = new Date(result.modified_date);
      } else {
        this.resultEmpty = true;
      }
      this.initialLoad = true;
      this.resultArrived = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
      this.cdr.detectChanges();
    });
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    let name = this.selectedOption['option']['name'] + ' - ' + this.selectedOption['subOption'];
    this.mixpanelService.widgetUpdated(name, false, this.startTime, this.endTime);
  }
}
