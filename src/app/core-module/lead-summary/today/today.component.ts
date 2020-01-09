import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { TodaySummary } from './todaySummary';

@Component({
  selector: 'app-today',
  templateUrl: './today.component.html',
  styleUrls: ['./today.component.scss']
})
export class TodayComponent implements OnInit {

  data: TodaySummary;
  
  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getTodayData();
  }

  getTodayData() {
    this.service.getTodaySection().subscribe(result => {
      this.data = result;
    });
  }

}
