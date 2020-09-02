import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { Info } from './info';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-info',
  templateUrl: './info.component.html',
  styleUrls: ['./info.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class InfoComponent implements OnInit {
  data: Info;
  minDigit = 1;
  loaded = false;
  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getData();
  }

  getData() {
    this.service.getSummaryInfo().subscribe(result => {
      this.data = result;
      this.loaded = true;
      for (var keys in this.data) {
        for (var key in this.data[keys]) {
          if (this.data[keys].hasOwnProperty(key)) {
            let temp = this.data[keys][key];
            this.data[keys][key] = (temp).toLocaleString('en-US', {minimumIntegerDigits: 2, useGrouping:false});
          }
        }
      }
    });
  }
}
