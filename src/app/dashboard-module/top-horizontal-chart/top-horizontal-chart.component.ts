import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import {
  IBarChartOptions,
} from 'chartist';
import * as Chartist from 'chartist';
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
  selectedOptions = [
    { label: '2020 (This year)', value: 2020 },
    { label: '2019', value: 2019 },
    { label: '2018', value: 2018 }
  ];

  @Output() public expandDashboardGraph = new EventEmitter<{}>();

  defaultParams = {
    'report_parameters': {
      'time_dimension': 'year',
      'date_range': {
        'start_date': '2020-01-01',
        'end_date': '2020-08-18'
      },
      'dimensions': [
        'advertiser__name'
      ],
      'metrics': ['deliveredRevenue'],
      'order_by': [
        {
          'field_name': 'year'
        }
      ]
    }
  }

  expand: boolean = false;
  revenueGraphData = [{ series: [], labels: [] }, { series: [], labels: [] }, { series: [], labels: [] }];
  revenueGraphOptions: IBarChartOptions = {
    horizontalBars: true,
    height: '358px',
    width: '100%',
    axisY: {
      offset: 200,
      showGrid: false,
      labelInterpolationFnc: (value, index, label) => {
        let color = this.getRandomColor();
        let wrapperClass = this.expand ? 'expanded-wrapper' : 'horizontal-chart-indicator-wrapper';

        if (value.length > 30)
          return '<div class="' + wrapperClass + '"><span class="horizontal-chart-oval sbh-10 text-uppercase w-color d-flex align-items-center justify-content-center" style="background-color:' + color + '">' + value.slice(0, 1) + '</span>' + '<span class="w-color t-10 horizontal-chart-indicator">' + value.substring(0, 15).concat('...', value.substring(value.length - 3, value.length)) + '</span></div>';
        else 
          return '<div class="' + wrapperClass + '"><span class="horizontal-chart-oval sbh-10 text-uppercase w-color d-flex align-items-center justify-content-center" style="background-color:' + color + '">' + value.slice(0, 1) + '</span>' + '<span class="w-color t-10 horizontal-chart-indicator">' + value + '</span></div>'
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
          style: 'text-anchor: middle;fill: #fff; font-size: 10; font-weight: 500'
        }).text((data.value.x || data.value.y) + this.max.symbol);

        // Rounded bars
        data.group.append(new Chartist.Svg('rect', {
          x: data.x2 - 5,
          y: data.y2 - 11,
          height: 22,
          width: 15,
          rx: 2,
          ry: 2,
          fill: ''
        }, 'ct-bar-top'));
    }
  }
}

constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {
  this.changeDateRange(true);
}

getDropdownOptions() {
  let options = [];
  let currentYear = new Date().getFullYear();
  options.push({ 'label': String(currentYear) + ' (This year)', 'value': currentYear })
  for (let i = 1; i <= 5; i++) {
    options.push({ 'label': String(currentYear - i), 'value': currentYear - i });
  }
  return options.filter(item => !this.selectedOptions.includes(item));
}

changeYear(value, index) {
  this.selectedOptions[index] = value;
  this.getSeriesData(index);
}

getSeriesData(index) {
  // Make defaultParams for each of the years and call the API.
  let params = Object.assign({}, this.defaultParams);

  /* Check if the year is prior to current year */
  let currentYear = new Date().getFullYear();

  if (this.selectedOptions[index].value < currentYear) {
    params.report_parameters.date_range.start_date = this.selectedOptions[index].value + '-01-01';
    params.report_parameters.date_range.end_date = this.selectedOptions[index].value + '-12-31';
  } else {
    let today = new Date();
    params.report_parameters.date_range.start_date = this.selectedOptions[index].value + '-01-01';
    params.report_parameters.date_range.end_date = new Date(today.getTime() - today.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
  }
  this.getData(params, this.selectedOptions[index].value, index);
}

toggleExpand() {
  if (this.expand) {
    this.expand = false;
    this.revenueGraphOptions.height = '358px';
  } else {
    this.expand = true;
    this.revenueGraphOptions.height = '598px';
  }
  this.resultArrived = false;
  this.expandDashboardGraph.emit({ component: 'top-horizontal-chart', expand: this.expand });
  this.changeDateRange(true);
}

changeDateRange(isYearly) {
  let tzoffset = (new Date()).getTimezoneOffset() * 60000;

  if (isYearly) {
    this.defaultParams.report_parameters.time_dimension = 'year';
    this.defaultParams.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
    this.defaultParams.report_parameters.date_range.start_date = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
  } else {
    this.defaultParams.report_parameters.time_dimension = 'monthly';
    this.defaultParams.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
    this.defaultParams.report_parameters.date_range.start_date = new Date((new Date().getFullYear(), new Date().getUTCMonth(), 1) - tzoffset).toISOString().split('T')[0];
  }

  this.selectedOptions.forEach((item, index) => {
    this.revenueGraphData[index].series = [];
    this.revenueGraphData[index].labels = [];
    this.getSeriesData(index);
  })
}

getData(passedParams, passedYear, index) {
  this.apiService.getDashboardMetrics(passedParams).subscribe(result => {

    this.revenueGraphData[index].series = [];
    this.revenueGraphData[index].labels = [];

    let newGraphLabels = [];
    result = result.sort((a, b) => a['deliveredRevenue__sum'] - b['deliveredRevenue__sum']).slice(0, 5);

    /* If this is the first graph, add labels */
    if (this.revenueGraphData[index].series.length === 0) {
      newGraphLabels = result.map(x => x.advertiser__name);
      this.revenueGraphData[index].labels = newGraphLabels;
    } else {
      newGraphLabels = result.map(x => x.advertiser__name);
      if (newGraphLabels.length > this.revenueGraphData[index].labels.length) {
        this.revenueGraphData[index].labels = newGraphLabels;
      }
    }

    let revenueGraphList = result.map(x => x['deliveredRevenue__sum']);

    /* Chart Ticks */
    this.max = Math.max.apply(null, revenueGraphList);
    this.max = NumberFormat.nFormatter(this.max, 2, 'en-US');
    this.revenueGraphData[index].series.push({ name: passedYear, data: revenueGraphList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', this.max.si)) }) });

    this.revenueGraphOptions.axisX = {
      showGrid: true,
      showLabel: true,
      labelInterpolationFnc: (value) => {
        return '<span class="ct-label">' + value.toString() + this.max.symbol + "</span>";
      }
    }

    setTimeout(() => {
      this.resultArrived = true;
      this.cdr.detectChanges();
    }, 1000);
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