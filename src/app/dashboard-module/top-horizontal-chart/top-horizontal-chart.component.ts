import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import {
  IChartistData,
  IBarChartOptions,
} from 'chartist';
import { NumberFormat } from '../../_utility/NumberFormat';
import { ChartEvent, ChartType } from 'ng-chartist';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';

@Component({
  selector: 'app-top-horizontal-chart',
  templateUrl: './top-horizontal-chart.component.html',
  styleUrls: ['./top-horizontal-chart.component.scss']
})
export class TopHorizontalChartComponent implements OnInit {

  type: ChartType = 'Bar';
  resultArrived: boolean = false;
  max: any;

  @Output() public expandDashboardGraph = new EventEmitter<{}>();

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

  expand: boolean = false;
  revenueGraphData: IChartistData = { series: [], labels: [] };
  revenueGraphOptions: IBarChartOptions = {
    horizontalBars: true,
    height: '328px',
    width: '100%',
    axisY: {
      offset: 120,
      showGrid: false,
      labelInterpolationFnc: (value, index, label) => {
        let color = this.getRandomColor();
        return '<div class="horizontal-chart-indicator-wrapper"><span class="horizontal-chart-oval sbh-10 text-uppercase w-color d-flex align-items-center justify-content-center" style="background-color:' + color + '">' + value.slice(0, 1) + '</span>' + '<span class="w-color t-10 horizontal-chart-indicator">' + value.substring(0, 8).concat('...', value.substring(value.length - 3, value.length)) + '</span></div>'
      }
    },
    plugins: [
      ChartistHTMLLabels()
    ]
  };
  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      /* Set lower line to solid dash */
      let left_line = Array.from(document.querySelectorAll('.top-horizontal-chart .ct-grid.ct-horizontal') as NodeListOf<any>)[0];
      if (left_line) {
        left_line.style.stroke = '#1a1c2a';
        left_line.style.strokeDasharray = '0';
        left_line.style.opacity = '1'
      }

      if (data.type === 'bar') {
        data.group.elem('text', {
          x: data.x1 + 24,
          y: ((data.y1 + data.y2) / 2) + 3,
          style: 'text-anchor: middle;fill: #2f325a; font-size: 10; font-weight: 500'
        }).text((data.value.x || data.value.y) + this.max.symbol);
      }
    }
  }

  constructor(private apiService: ApiService) {
    this.changeDateRange(false);
    this.getData();
  }

  toggleExpand() {
    if (this.expand) {
      this.expand = false;
      this.revenueGraphOptions.height = '328px';
    } else {
      this.expand = true;
      this.revenueGraphOptions.height = '598px';
    }
    this.resultArrived = false;
    this.expandDashboardGraph.emit({ component: 'top-horizontal-chart', expand: this.expand });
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
      let revenueGraphList = result.map(x => x[this.selectedMetric.value + '__sum']).sort();

      /* Chart Ticks */
      this.max = Math.max.apply(null, revenueGraphList);
      this.max = NumberFormat.nFormatter(this.max, 2, 'en-US');
      this.revenueGraphData.series = [revenueGraphList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', this.max.si)) })]

      this.revenueGraphOptions.axisX = {
        showGrid: true,
        showLabel: true,
        labelInterpolationFnc: (value) => {
          return '<span class="ct-label">' + value.toString() + this.max.symbol + "</span>";
        }
      }
    })
  }

  getRandomColor() {
    let colors = ['#FF5252', '#FF9800', '#FCD740',
      '#37DEFC', '#7B40FF',
      '#FC4DC5'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  ngOnInit() { }
}