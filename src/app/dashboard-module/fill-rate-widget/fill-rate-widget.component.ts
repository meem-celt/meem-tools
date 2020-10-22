import { Component, OnInit } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { ApiService } from '../../_services/api.service';

@Component({
  selector: 'app-fill-rate-widget',
  templateUrl: './fill-rate-widget.component.html',
  styleUrls: ['./fill-rate-widget.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class FillRateWidgetComponent implements OnInit {
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  initialLoad: boolean = false;

  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '2020-07-01',
        'end_date': '2020-07-28'
      },
      'metrics': ['fillRate'],
      'time_dimension': 'year'
    }
  }
  fillRate = 0;
  updatedTimeStamp = new Date();

  constructor(private apiService: ApiService) { }

  ngOnInit() {
    this.changeDateRange(false);
    this.getData();
  }

  changeDateRange(isYearly) {
    let tzoffset = new Date().getTimezoneOffset() * 60000;

    if (isYearly) {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date(new Date(new Date().getFullYear(), 0, 1).getTime() - tzoffset).toISOString().split('T')[0];
    } else {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date(new Date(new Date().getFullYear(), new Date().getUTCMonth(), 1).getTime() - tzoffset).toISOString().split('T')[0];
    }
    this.getData();
  }

  getData() {
    this.resultArrived = false;
    this.fillRate = 0;
    this.apiService.getFillRateMetrics(this.params).subscribe(result => {
      if (result.length > 0 && 'fillRate__sum' in result[0]) {
        this.resultEmpty = false;
        this.fillRate = result[0].fillRate__sum;
      } else {
        this.resultEmpty = true;
      }
    })

    // Get Fill Rate Updated Timestamp
    this.apiService.getFillRateUpdatedTime().subscribe(result => {
      this.resultArrived = true;
      this.initialLoad = true;
      if (result && result.results.length > 0 && 'modified_date' in result.results[0]) {
        this.resultEmpty = false;
        this.updatedTimeStamp = new Date(result.results[0].modified_date);
      } else {
        this.resultEmpty = true;
      }
    })
  }
}