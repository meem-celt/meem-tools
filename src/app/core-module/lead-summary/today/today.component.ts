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

  tabConfig = 'TodayWidget';
  loaded = false;

  // Mixpanel
  startTime: number;
  endTime: number;
  date: Date;
  today: string;
  widgets = [];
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
    this.service.getTabConfiguration(this.tabConfig).subscribe((result) => {
      let widget = result[0].tab;
      widget.forEach(today => {
        let info = {};
        if (today.countEndPoint.includes('dateRange')) {
          today.countEndPoint = today.countEndPoint.replace('{dateRange}', this.today);
        }
        this.service.getWidgetCount(today.countEndPoint).subscribe(res => {
          info['key'] = today.name;
          info['name'] = today.displayName;
          info['count'] = res;
          this.widgets.push(info);
        });
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent();
      });
      setTimeout(() => {
        this.loaded = true;
      }, 2000);
    });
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

  getCapitalize(str) {
    return this.utils.getStrWithoutUnderscores(str);
  }
}