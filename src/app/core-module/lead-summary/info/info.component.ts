import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { Info } from './info';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-info',
  templateUrl: './info.component.html',
  styleUrls: ['./info.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class InfoComponent implements OnInit {
  data: any;
  loaded = false;
  value:string;
  key:string;
 
  constructor(private service: ApiService,
    private utils: UtilsService) {
      this.data = new Info(this.value, this.key);
     }

  ngOnInit() {
    this.getData();
  }

  getData() {
    this.service.getSummaryInfo().subscribe(result => {
      let data = result;
      this.loaded = true;
      for (var keys in data) {
        for (var key in data[keys]) {
          if (data[keys].hasOwnProperty(key)) {
            let temp = data[keys][key];
            let ObjectState = '';
            this.data[keys][key]['value'] = temp; //(temp).toLocaleString('en-US', {minimumIntegerDigits: 2, useGrouping:false});
            ObjectState = keys.replace('_summary','');
            this.data[keys][key]['objectStateKey'] = ObjectState + '_' + key;
          }
        }
      }
    });
  }

  getDynamicTab(objectState) {
    let element = objectState.toLowerCase();
    this.service.getWidgetTabConfigurations(element).subscribe(config => {
      if (config.results.length > 0) {
        this.utils.addEntityTab(config.results[0]);
      }
    });
  }
}