import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { Info } from './info';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { MixpanelService } from '../../../_services/mixpanel.service';

@Component({
  selector: 'app-info',
  templateUrl: './info.component.html',
  styleUrls: ['./info.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class InfoComponent implements OnInit {
  data: Info;
  loaded = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private mixpanelService: MixpanelService) { }

  ngOnInit() {
    this.getData();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.service.getSummaryInfo().subscribe(result => {
      this.data = result;
      this.loaded = true;
      for (var keys in this.data) {
        for (var key in this.data[keys]) {
          if (this.data[keys].hasOwnProperty(key)) {
            let temp = this.data[keys][key];
            this.data[keys][key] = temp; //(temp).toLocaleString('en-US', {minimumIntegerDigits: 2, useGrouping:false});
          }
        }
      }
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Campaignes, Leads, Goals', false, this.startTime, this.endTime);
  }
}