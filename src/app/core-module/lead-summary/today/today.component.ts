import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { TodaySummary } from './todaySummary';

@Component({
  selector: 'app-today',
  templateUrl: './today.component.html',
  styleUrls: ['./today.component.scss']
})
export class TodayComponent implements OnInit {
  minDigit = 2;
  data: TodaySummary;
  
  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getTodayData();
  }

  getTodayData() {
    const minDigitLocal = this.minDigit;
    this.service.getTodaySection().subscribe(result => {
      this.data = result;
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

}
