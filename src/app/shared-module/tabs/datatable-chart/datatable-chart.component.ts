import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import * as Chartist from 'chartist';
import { IBarChartOptions } from 'chartist';
import { ChartType, ChartEvent } from 'ng-chartist';
import { BaseInputField } from '../../custom-forms/base-input-field';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';
import * as ChartistTooltip from '../../../../assets/js/chartist-plugin-tooltip';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-datatable-chart',
  templateUrl: './datatable-chart.component.html',
  styleUrls: ['./datatable-chart.component.scss']
})
export class DatatableChartComponent implements OnInit {
  type: ChartType = 'Bar';
  max_currency: any;
  initialLoad: boolean = false;
  resultArrived: boolean = false;
  @Input() selectedDateRange;
  @Input() isExpanded = false;
  @Input() overallParams;
  @Input() isReset;
  @Input() currentTab;
  @Output() public isResultArrived = new EventEmitter<{}>();
  @Output() public selectedParams = new EventEmitter<{}>();
  @Output() public dateRangeReset = new EventEmitter<{}>();
  @Output() public isProgFormValid = new EventEmitter<{}>();

  resultEmpty: boolean = false;
  currencyFormat: string;

  /* Filter Form */
  dateRangeOpen = false;
  drilldownOpen = false;
  filterForm: FormGroup;
  filterField: BaseInputField<any>[];
  selectedProgrammaticPartner = 'All';
  expand: boolean = false;
  resultTotal: number = 0;
  tooltipMetric = '';
  yAxisDiff;

  revenueGraphData = { series: [], labels: [] };
  revenueGraphOptions: IBarChartOptions = {
    height: '500px',
    width: '100%',
    seriesBarDistance: 25,
    stackBars: true,
    axisX: {
      showGrid: true,
      labelInterpolationFnc: function (value) {
        if (value === null) {
          return ''
        }
        if (value.length > 8)
          return `<div><span class ="ct-label ct-horizontal ct-end text-nowrap chart-tooltip top-30"
        id="${value}">${value.substring(0, 5).concat('...', value.substring(value.length - 3, value.length))}</span></div>`;
        else
          return `<span class ="ct-label ct-horizontal ct-end text-nowrap">${value}</span>`;
      }
    },
    plugins: [ChartistTooltip({
      class: 'prog-db-tooltip',
      anchorToPoint: true,
      appendToBody: true,
      tooltipFnc: (meta, y, index) => {
        if (y) {
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'visible';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '104px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '67px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '16px';
          return y + ' ' + this.maxCurrency.symbol + `<br><span class="prog-db-tooltip-text-class text-nowrap">${this.tooltipMetric}</span>`;
        } else {
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'hidden';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '0';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '0';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '0';
        }
      }
    }),
    ChartistHTMLLabels()]
  };

  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      /* Set lower line to solid dash */
      let lower_line = Array.from(document.querySelectorAll('.programmatic-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      let lower_line_next = Array.from(document.querySelectorAll('.programmatic-chart .ct-grid.ct-vertical') as NodeListOf<any>)[1];
      if (lower_line && lower_line_next) {
        this.yAxisDiff = Number(lower_line.getAttribute("y2")) - Number(lower_line_next.getAttribute("y1"));
        if (this.yAxisDiff) {
          let yLabelRef = Array.from(document.querySelectorAll('.programmatic-label'));
          for (let i = 0; i <= yLabelRef.length - 1; i++) {
            if (i === yLabelRef.length - 1) {
              yLabelRef[i].setAttribute('style', 'margin-top: 20px');
            } else {
              yLabelRef[i].setAttribute('style', 'margin-top:' + (this.yAxisDiff.toFixed(2) - 10) + 'px');
            }
          }
        }
      }
      if (lower_line) {
        lower_line.style.strokeDasharray = '0';
        lower_line.style.opacity = '1'
      }
      if (data.type === 'bar' && data.value.y > 0) {
        data.group.append(new Chartist.Svg('rect', {
          'ct:index': data.index,
          x: data.x2 - 11,
          y: data.y2 - 2,
          height: 3,
          width: 22,
          rx: 2,
          ry: 2,
          fill: ''
        }, 'ct-bar-top'));
      }
    }
  }

  tooltipOffset: Number = -112;
  maxCheckAble = 5;
  options = { 'id': 0, 'name': 'All' };
  dateRange;
  disabled = false;
  disableNextRangeButton = false;
  selecteProgPartnerArr = [];
  passedParams = {
    "report_parameters": {
      "date_range": {
        "start_date": "2020-09-17",
        "end_date": "2020-09-30"
      },
      "dimensions": [
        "dimension__name"
      ],
      "dimension_filters": [
        {
          "filters": [
            { "include": false, "field": "dimension__name", "operator_string": "=", "value": 'LineItem' }
          ]
        }
      ],
      "metrics": [
        "totalInventory",
        "possibleUnits"
      ],
      "pagination": {
        "limit": 6,
        "offset": 0
      }
    }
  }
  maxCurrency: any;
  currentMax: number = 0;
  startDateRange;
  endDateRange;
  rightOffsetLimitReached = false;
  leftOffsetLimitReached = false;
  isRightIconHidden = false;
  isLeftIconHidden = false;
  extraKeyMapping;
  constructor(private apiService: ApiService ) { }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      if(this.currentTab.meta && this.currentTab.meta['extraKeyMapping']) {
        this.extraKeyMapping = this.currentTab.meta['extraKeyMapping'];
      }
      console.log(this.extraKeyMapping)
    }
  }

  ngOnInit(): void {
    this.initialLoad = true;
    this.resultArrived = true;
    this.apiService.getSimulationMetricData(this.passedParams).subscribe(result => {
        this.revenueGraphData.series = [[1,2,3,4,5],[10,20,30,40,50], [100,200,300,400,500]];
        this.revenueGraphData.labels = ['a','b','c']
    });
  }

}
