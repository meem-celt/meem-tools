import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { TodaySummary } from './todaySummary';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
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
  
  constructor(private service: ApiService,  private utils: UtilsService) { 
    this.data = new TodaySummary();
  }

  ngOnInit() {
    this.getTodayData();
  }

  getTodayData() {
    const minDigitLocal = this.minDigit;
    this.service.getTodaySection().subscribe(result => {
      console.log(result);
      Object.keys(result).forEach((obj, value) => {
        if (this.data.hasOwnProperty(obj)) {
          this.data[obj].value = value;
        }
      });
      this.loaded = true;
      for (const key in this.data) {
        if (minDigitLocal < this.data[key].toString().length) {
          this.minDigit = this.data[key].toString().length;
        }
      }
    });
  }

  getNumberToMinDigit(number) {
    return (number).toLocaleString('en-US', {minimumIntegerDigits: this.minDigit, useGrouping:false});
  }

  getDynamicTab(objectState) {
    const date = new Date();
    const today = format(date, 'yyyy-MM-dd');
    let element = objectState.toLowerCase();
    this.service.getWidgetTabConfigurations(element).subscribe(config => {
      if (config.results.length > 0) {
        config.results[0].countEndPoint = config.results[0].countEndPoint + today;
        this.utils.addEntityTab(config.results[0]);
      }
    });
  }
}