import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';

@Component({
  selector: 'app-fill-rate-widget',
  templateUrl: './fill-rate-widget.component.html',
  styleUrls: ['./fill-rate-widget.component.scss']
})
export class FillRateWidgetComponent implements OnInit {
  resultArrived: boolean = false;

  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '2020-07-01',
        'end_date': '2020-07-28'
      },
      'metrics': ['fillRate'],
    }
  }
  fillRate = 0;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.getData();
  }

  // changeDateRange(isYearly) {
  //   if (isYearly) {
  //     this.params.report_parameters.time_dimension = 'year';
  //     this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
  //     this.params.report_parameters.date_range.start_date = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
  //   } else {
  //     this.params.report_parameters.time_dimension = 'monthly';
  //     this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
  //     this.params.report_parameters.date_range.start_date = new Date(new Date().getFullYear(), new Date().getUTCMonth(), 1).toISOString().split('T')[0];
  //   }
  //   this.getData();
  // }

  getData() {
    this.resultArrived = false;
    this.fillRate = 0;
    this.apiService.getFillRateMetrics(this.params).subscribe(result => {
      this.resultArrived = true;
      this.fillRate = result.fillRate__sum;
    })
  }

}
