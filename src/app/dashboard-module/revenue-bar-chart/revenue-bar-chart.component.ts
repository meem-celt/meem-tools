import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import {
  IChartistData,
  IBarChartOptions,
} from 'chartist';
import { ChartType } from 'ng-chartist';
import { NumberFormat } from '../../_utility/NumberFormat';
import ChartistTooltip from 'chartist-plugin-tooltips-updated';

@Component({
  selector: 'app-revenue-bar-chart',
  templateUrl: './revenue-bar-chart.component.html',
  styleUrls: ['./revenue-bar-chart.component.scss']
})
export class RevenueBarChartComponent implements OnInit {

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
    height: '338px',
    width: '100%',
    axisX: {
      showGrid: false,
      labelInterpolationFnc: function (value, index, label) {
        return value.split(' ')[0];
      }
    },
  };

  constructor(private apiService: ApiService) {
    this.getData();
  }

  changeMetric(value) {
    this.selectedMetric = value;
    this.params.report_parameters.metrics = [this.selectedMetric.value];
    this.getData();
  }

  getData() {
    this.resultArrived = false;
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];
    this.apiService.getDashboardMetrics(this.params).subscribe(result => {
      this.resultArrived = true;
      result = result.slice(0, 10);
      this.revenueGraphData.labels = result.map(x => x.advertiser__name).sort();
      let revenueGraphList = result.map(x => x[this.selectedMetric.value + '__sum']);

      /* Chart Ticks */
      let max = Math.max.apply(null, revenueGraphList);
      max = NumberFormat.nFormatter(max, 2, 'en-US');
      this.revenueGraphData.series = [revenueGraphList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', max.si)) })];
      this.revenueGraphOptions.axisY = {
        labelInterpolationFnc: function (value, index, label) {
          return value.toString() + max.symbol;
        }
      }
      this.revenueGraphOptions.plugins = [
        ChartistTooltip({
          appendToBody: true,
          class: 'w-color'
        })
      ]
    })
  }

  ngOnInit() { }
}