import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import {
  IChartistData,
  IBarChartOptions,
} from 'chartist';
import * as Chartist from 'chartist';
import { ChartType, ChartEvent } from 'ng-chartist';
import { NumberFormat } from '../../_utility/NumberFormat';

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
    { label: 'Booked', value: 'bookedRevenue' },
    { label: 'Delivered', value: 'deliveredRevenue' }
  ]

  @Input() public dashboardExpand: boolean;
  @Output() public expandDashboardGraph = new EventEmitter<{}>();

  expand: boolean = this.dashboardExpand;

  selectedMetric = this.dropdownMetrics[1];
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
    plugins: []
  };

  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      /* Set lower line to solid dash */
      let lower_line = Array.from(document.querySelectorAll('.revenue-bar-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      if (lower_line) {
        lower_line.style.strokeDasharray = '0';
        lower_line.style.opacity = '1'
      }
      if (data.type === 'bar') {
        data.group.append(new Chartist.Svg('rect', {
          x: data.x2 - 11,
          y: data.y2 - 5,
          height: 15,
          width: 22,
          rx: 4,
          ry: 4,
          fill: ''
        }, 'ct-bar-top'));
      }
    }
  }

  constructor(private apiService: ApiService) {
    this.getData();
  }

  changeMetric(value) {
    this.selectedMetric = value;
    this.params.report_parameters.metrics = [this.selectedMetric.value];
    this.getData();
  }

  toggleExpand() {
    this.expand = this.dashboardExpand;
    if (this.expand) {
      this.expand = false;
    } else {
      this.expand = true;
    }
    this.expandDashboardGraph.emit({ component: 'revenue-bar-chart', expand: this.expand })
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
      if (this.dashboardExpand) {
        this.revenueGraphOptions.height = '628px';
      } else {
        this.revenueGraphOptions.height = '338px';
      }
    })
  }

  ngOnInit() { }
}