import { Component, Input, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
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
  tabConfig = 'InfoWidget';
  loaded = false;
  widgets = [[],[],[]];
  // Mixpanel
  startTime: number;
  endTime: number;

  objectData: [];
  constructor(private service: ApiService, private mixpanelService: MixpanelService,
    private utils: UtilsService,private dataShare: DataShareService) {
      this.getData();
     }
     

  ngOnInit() {
  }

  getData() {
    this.startTime = new Date().getTime();
    this.service.getTabConfiguration(this.tabConfig).subscribe((result) => {
      let widget = result[0].tab;
      let info: any;
      widget.forEach(tab => {
        if (tab.hasOwnProperty('meta') && tab.meta.hasOwnProperty('widget')) {
          this.service.getWidgetCount(tab.countEndPoint).subscribe(res => {
            info = {};
            info['key'] = tab.name;
            info['xpos'] = tab.meta.widget.xpos;
            info['ypos'] = tab.meta.widget.ypos;
            info['name'] = this.getCapitalize(tab.meta.widget.name);
            info['count'] = res;
            info['title'] = tab.meta.widget.title;
            let ind = Number(tab.meta.widget.xpos);
            this.widgets[ind].push(info);
          }, (error => {
            info = {};
            info['key'] = tab.name;
            info['xpos'] = tab.meta.widget.xpos;
            info['ypos'] = tab.meta.widget.ypos;
            info['name'] = this.getCapitalize(tab.meta.widget.name);
            info['count'] = 0;
            info['title'] = tab.meta.widget.title;
            let ind = Number(tab.meta.widget.xpos);
            this.widgets[ind].push(info);
          }));
        }
      });
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });
    setTimeout(() => {
      this.loaded = true;
    }, 5000);
  }


  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Campaigns, Leads, Goals', false, this.startTime, this.endTime);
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


  sortArrayAsc(widgetData) {
    widgetData.sort(function (a, b) {
      return a.ypos - b.ypos;
    });
    return widgetData;
  }

  getTitle(widgetData, xpos) {
    let data = widgetData.filter(ele => ele.xpos == xpos && ele.ypos == '0');
    if (data.length > 0) {
      return data[0].title;
    }
  }

  get widgetsData() {
    if (this.loaded) {
      return this.widgets;
    }
  }

  getCustomCss(data, element) {
    switch (element) {
      case 'div':
        if (data.xpos === "0" && data.ypos === "0") { return 'danger' }
        else if (data.xpos === "1" && data.ypos === "1") { return 'warning' }
        else if (data.xpos === "2" && data.ypos === "2") { return 'info' }
        else return 'bgcolor';
      case 'span1': if (data.ypos == '0' && data.xpos == '0' || data.ypos == '1' && data.xpos == '1' || data.ypos == '2' && data.xpos == '2') { return '' }
      else return 'pw-color';
      case 'span2': if (data.ypos == '0' && data.xpos == '0' || data.ypos == '1' && data.xpos == '1' || data.ypos == '2' && data.xpos == '2') { return '' }
      else return 'sgt-color';
      case 'icon' : if(data[0].xpos == '0') {return 't-16 icon2-campaign'}
      else if(data[0].xpos == '1') {return 'icon2-leads'}
      else if(data[0].xpos == '2') {return 'icon2-goals'}
    }
  }

  getCapitalize(str) {
    return this.utils.getStrWithoutUnderscores(str);
  }
}