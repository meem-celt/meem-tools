import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import {
  IChartistData,
  IBarChartOptions,
} from 'chartist';
import { NumberFormat } from '../../_utility/NumberFormat';
import { ChartType } from 'ng-chartist';

@Component({
  selector: 'app-top-horizontal-chart',
  templateUrl: './top-horizontal-chart.component.html',
  styleUrls: ['./top-horizontal-chart.component.scss']
})
export class TopHorizontalChartComponent implements OnInit {

  type: ChartType = 'Bar';
  resultArrived: boolean = false;

  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Targeted', value: 'target' },
    { label: 'Pipeline', value: 'pipeline' },
    { label: 'Sales Booked', value: 'salesBooked' },
    { label: 'Booked', value: 'bookedRevenue' },
    { label: 'Delivered', value: 'deliveredRevenue' }
  ]

  selectedMetric = this.dropdownMetrics[4];
  params = {
    'report_parameters': {
      'time_dimension': 'year',
      'date_range': {
        'start_date': '2020-01-01',
        'end_date': '2020-07-28'
      },
      'dimensions': [
        'advertiser__name'
      ],
      'metrics': [this.selectedMetric.value],
      'order_by': [
        {
          'field_name': 'year'
        }
      ]
    }
  }

  revenueGraphData: IChartistData = { series: [], labels: [] };
  revenueGraphOptions: IBarChartOptions = {
    horizontalBars: true,
    height: '338px',
    width: '100%',
    axisY: {
      offset: 70,
      showGrid: true,
      labelInterpolationFnc: function (value, index, label) {
        return value.split(' ')[0];
      }
    },
  };

  constructor(private apiService: ApiService) {
    this.changeDateRange(false);
    this.getData();
  }

  changeMetric(value) {
    this.selectedMetric = value;
    this.params.report_parameters.metrics = [this.selectedMetric.value];
    this.getData();
  }

  changeDateRange(isYearly) {
    let tzoffset = (new Date()).getTimezoneOffset() * 60000;
    
    if (isYearly) {
      this.params.report_parameters.time_dimension = 'year';
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    } else {
      this.params.report_parameters.time_dimension = 'monthly';
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date((new Date().getFullYear(), new Date().getUTCMonth(), 1) - tzoffset).toISOString().split('T')[0];
    }
    this.getData();
  }

  getData() {
    this.resultArrived = false;
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];
    this.apiService.getDashboardMetrics(this.params).subscribe(result => {
      this.resultArrived = true;
      result = result.slice(0, 5);
      this.revenueGraphData.labels = result.map(x => x.advertiser__name).sort();
      let revenueGraphList = result.map(x => x[this.selectedMetric.value + '__sum']);
      this.revenueGraphData.series = [revenueGraphList]

      let ticks = [0];
      let max = Math.max.apply(null, revenueGraphList);
      max = NumberFormat.nFormatter(max, 2, 'en-US');
      ticks.push(Math.ceil(Number((max.value * 0.35).toFixed(2))));
      ticks.push(Math.ceil(Number((max.value * 0.70).toFixed(2))));
      ticks.push(Math.ceil(max.value));

      this.revenueGraphOptions.axisX = {
        showGrid: false,
        showLabel: true,
        labelInterpolationFnc: function (value) {
          return value.toString() + max.symbol;
        }
      }
    })
  }

  ngOnInit() { }
}