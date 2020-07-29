import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';

@Component({
  selector: 'app-number-widget',
  templateUrl: './number-widget.component.html',
  styleUrls: ['./number-widget.component.scss']
})
export class NumberWidgetComponent implements OnInit {


  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Targeted', value: 'target' },
    { label: 'Sales Booked', value: 'salesBooked' },
    { label: 'Booked', value: 'bookedRevenue' },
    { label: 'Delivered', value: 'deliveredRevenue' }
  ]

  selectedMetric = this.dropdownMetrics[2];
  resultArrived: boolean = false;

  params = {
    'report_parameters': {
      'time_dimension': 'monthly',
      'date_range': {
        'start_date': '2020-07-01',
        'end_date': '2020-07-28'
      },
      'dimensions': [],
      'metrics': [this.selectedMetric.value, 'pipeline'],
    }
  }
  selectedMetricRevenue = 0;
  pipelineRevenue = 0;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.getData();
  }

  changeDateRange(isYearly) {
    console.log(isYearly, 'aaaa');
    if (isYearly) {
      this.params.report_parameters.time_dimension = 'year';
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    } else {
      this.params.report_parameters.time_dimension = 'monthly';
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date(new Date().getFullYear(), new Date().getUTCMonth(), 1).toISOString().split('T')[0];
    }
    this.getData();
  }

  changeMetric(value) {
    this.selectedMetric = value;
    this.params.report_parameters.metrics = [this.selectedMetric.value, 'pipeline'];
    this.getData();
  }

  getData() {
    this.resultArrived = false;
    this.selectedMetricRevenue = 0;
    this.pipelineRevenue = 0;
    this.apiService.getDashboardMetrics(this.params).subscribe(result => {
      this.resultArrived = true;
      this.selectedMetricRevenue = result[0][this.selectedMetric.value + '__sum'];
      this.pipelineRevenue = result[0].pipeline__sum;
    })
  }

}
