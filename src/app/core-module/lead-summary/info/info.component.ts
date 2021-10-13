import { Component, Input, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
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
  widgets: any;
  objectData: [];
  constructor(private service: ApiService,
    private utils: UtilsService,private dataShare: DataShareService) {
      this.widgets = {
        "Campaign": [],
        "Goal": [],
        "Lead": []
      }
      this.getData();
     }
     

  ngOnInit() {
  }

  getData() {
    this.service.getTabConfiguration(this.tabConfig).subscribe((result) => {
      let widget = result[0].tab;
      Object.keys(this.widgets).forEach(key => {
        let filter = widget.filter(ele => ele.dt_name === key);
        let info: any;
        filter.forEach(tab => {
          if (tab.hasOwnProperty('meta') && tab.meta.hasOwnProperty('widget')) {
            this.service.getWidgetCount(tab.countEndPoint).subscribe(res => {
              info = {};
              info['key'] = tab.name;
              info['pos'] = tab.meta.widget.pos;
              info['name'] = this.getCapitalize(tab.meta.widget.name);
              info['count'] = res;
              this.widgets[key].push(info);
            });
          }
        })
      })
    });
    setTimeout(() => {
      this.loaded = true;
    }, 5000);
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

  sortArrayAsc(obj) {
    obj.sort(function (a, b) {
      return a.pos - b.pos;
    });
    return obj;
  }

  getCapitalize(str) {
    return this.utils.getStrWithoutUnderscores(str);
  }
}