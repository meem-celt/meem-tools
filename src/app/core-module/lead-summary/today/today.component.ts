import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { TodaySummary } from './todaySummary';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { MixpanelService } from '../../../_services/mixpanel.service';

import { UtilsService } from 'src/app/_services/utils.service';
import { format } from 'date-fns';
@Component({
  selector: 'app-today',
  templateUrl: './today.component.html',
  styleUrls: ['./today.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class TodayComponent implements OnInit {
  minDigit = 2;
  data: TodaySummary;
  loaded = false;

  // Mixpanel
  startTime: number;
  endTime: number;
  date: Date;
  today: string;
  constructor(private service: ApiService,  private utils: UtilsService,
    private mixpanelService: MixpanelService) { 
    this.data = new TodaySummary();
    this.date = new Date();
    this.today = format(this.date, 'yyyy-MM-dd');
  }

  ngOnInit() {
    this.getTodayData();
  }

  getTodayData() {
    this.startTime = new Date().getTime();
    const minDigitLocal = this.minDigit;
    Object.keys(this.data).forEach((obj: any) => {
      let today = this.today;
      if (this.data[obj].objectState && this.data[obj].objectStateKey) {
        this.service.getObjectStateCount(this.data[obj].url, this.data[obj].objectStateKey).subscribe((result:number) => {
          this.data[obj].value = result;
        })
      } else {
        this.service.getCountOnDateRange(this.data[obj].url, today).subscribe(result => {
          this.data[obj].value = result;
        })
      }
      this.loaded = true;
      for (const key in this.data) {
        if (minDigitLocal < this.data[key].toString().length) {
          this.minDigit = this.data[key].toString().length;
        }
      }
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });
  }

  getNumberToMinDigit(number) {
    return (number).toLocaleString('en-US', {minimumIntegerDigits: this.minDigit, useGrouping:false});
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Today', false, this.startTime, this.endTime);
  }
  
  getDynamicTab(objectState) {
    let element = objectState.toLowerCase();
    this.service.getWidgetTabConfigurations(element).subscribe(config => {
      if (config.results.length > 0 && config.results[0].countEndPoint.includes('dateRange')) {
        config.results[0].countEndPoint = config.results[0].countEndPoint.replace('{dateRange}', this.today);
        this.utils.addEntityTab(config.results[0]);
      } else if (config.results.length > 0 && config.results[0].countEndPoint.includes('object_state__key')) {
        this.utils.addEntityTab(config.results[0]);
      }
    });
  }
}