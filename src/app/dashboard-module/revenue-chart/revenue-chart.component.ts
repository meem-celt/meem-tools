import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import {
  IChartistData,
  ILineChartOptions,
} from 'chartist';
import { ChartType, ChartEvent } from 'ng-chartist';
import { NumberFormat } from '../../_utility/NumberFormat';

@Component({
  selector: 'app-revenue-chart',
  templateUrl: './revenue-chart.component.html',
  styleUrls: ['./revenue-chart.component.scss']
})
export class RevenueChartComponent implements OnInit {

  type: ChartType = 'Line';
  resultArrived: boolean = false;

  @Input() public dashboardExpand: boolean;
  @Output() public expandDashboardGraph = new EventEmitter<{}>();

  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Targeted', value: 'target' },
    { label: 'Booked', value: 'bookedRevenue' },
    { label: 'Delivered', value: 'deliveredRevenue' }
  ]

  expand: boolean = false;
  selectedMetric = this.dropdownMetrics[1];
  params = {
    'report_parameters': {
      'time_dimension': 'monthly',
      'date_range': {
        'start_date': '2020-01-01',
        'end_date': '2020-08-09'
      },
      'dimensions': [
      ],
      'metrics': [this.selectedMetric.value],
      'order_by': [
        {
          'field_name': 'month'
        }
      ]
    }
  }

  revenueGraphData: IChartistData = { series: [], labels: [] };
  
  revenueGraphOptions: ILineChartOptions = {
    height: '338px',
    width: '100%',
    lineSmooth: false,
    axisX: {
      showGrid: false,
      labelInterpolationFnc: function (value, index, label) {
        const date = new Date(value.toString());
        return new Intl.DateTimeFormat('en', { month: 'short' }).format(date);
      }
    },
  };

  revenueGraphEvents: ChartEvent = {
    draw: () => {
      /* Set lower line to solid dash */
      let lower_line = Array.from(document.querySelectorAll('.revenue-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      if (lower_line) {
        lower_line.style.strokeDasharray = '0';
        lower_line.style.opacity = '1'
      }
    }
  }

  constructor(private apiService: ApiService) {
    this.getData();
  }

  toggleExpand() {
    this.expand = this.dashboardExpand;
    if (this.expand) {
      this.expand = false;
    } else {
      this.expand = true;
    }
    this.expandDashboardGraph.emit({ component: 'revenue-chart', expand: this.expand });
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
      this.revenueGraphData.labels = result.map(x => x.monthly).sort();
      let revenueGraphList = result.map(x => x[this.selectedMetric.value + '__sum']);
      this.revenueGraphData.series = [revenueGraphList];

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