import { Component, Input, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { Info } from './info';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { MixpanelService } from '../../../_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-info',
  templateUrl: './info.component.html',
  styleUrls: ['./info.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class InfoComponent implements OnInit {
  @Input() public pageName;
  data: any;
  loaded = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  value:string;
  key:string;
  objectStates: any;
  objectData: [];
  constructor(private service: ApiService, private mixpanelService: MixpanelService,
    private utils: UtilsService,private dataShare: DataShareService) {
      this.data = new Info(this.value, this.key);
      this.objectStates = {
        "campaign": [{ "at_risk": '' }, { "ending_today": '' }, { "live": '' }],
        "lead": [{ "approved": '' }, { "pending_approval": '' }, { "live": '' }],
        "goal": [{ "at_risk": '' }, { "ending_today": '' }, { "live": '' }]
      };
      this.getData();
     }
     

  ngOnInit() {
  }

  getData() {
    this.startTime = new Date().getTime();

    Object.keys(this.objectStates).forEach((key) => {
      let i = 0;
      let object_state = []
      let tab_key;
      this.objectStates[key].forEach(ele => {
        let obj = Object.keys(ele);
        let obj_key = obj[0];
        let data = {};
        this.service.getObjectStateCount(key, obj_key).subscribe(res => {
          tab_key = key + '_' + obj_key;
          data = { [obj_key]: res, 'objectStateKey': tab_key }
          object_state.push(data)
        });
        i++;
      });
      this.objectStates[key] = object_state;
    });
    setTimeout(() => {
      this.loaded = true;
    }, 5000);
  }

  getObjectState(data: any,state) {
    if (data.length > 0) {
      let index = data.findIndex(obj => obj.hasOwnProperty(state));
      if (index > -1) {
        return data[index][state];
      }
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Campaignes, Leads, Goals', false, this.startTime, this.endTime);
  }
  
  getDynamicTab(objectState) {
    let element = objectState.toLowerCase();
    this.service.getTabConfiguration(this.pageName).subscribe((result) => {
      let tab = result[0].tab.find(obj => obj.name === objectState);
      if (tab && tab.displayName) {
        this.dataShare.setTabReload(tab.displayName);
      } else {
        this.service.getWidgetTabConfigurations(element).subscribe(config => {
          if (config.results.length > 0) {
            this.utils.addEntityTab(config.results[0]);
          }
        });
      }
    })
  }
}