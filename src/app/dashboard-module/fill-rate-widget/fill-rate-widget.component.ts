import { Component, OnInit } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { ApiService } from '../../_services/api.service';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth, startOfYear } from 'date-fns';
import { MixpanelService } from '../../_services/mixpanel.service';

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
      'metrics': ['fillRate'],
    }
  }
  fillRate = 0;
  updatedTimeStamp = new Date();
  
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService,
    private mixpanelService: MixpanelService) { }

  ngOnInit() {
    this.changeDateRange(false);
    this.getData();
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

  getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.fillRate = 0;
    this.apiService.getFillRateMetrics(this.params).subscribe(result => {
      if (Array.isArray(result) && result.length === 0) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
        result = result[0];
        if (result.fillRate__sum) {
          this.fillRate = result.fillRate__sum;
        } else {
          this.fillRate = 0;
        }
      }
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    })

    // Get Fill Rate Updated Timestamp
    this.apiService.getFillRateUpdatedTime().subscribe(result => {
      this.initialLoad = true;
      this.resultArrived = false;
      setTimeout(() => {
        if (result && result.results.length > 0 && 'modified_date' in result.results[0]) {
          this.resultEmpty = false;
          this.updatedTimeStamp = new Date(result.results[0].modified_date);
        } else {
          this.resultEmpty = true;
        }
        this.resultArrived = true;
      }, 100);
    })
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Fill Rate', false, this.startTime, this.endTime);
  }
}
