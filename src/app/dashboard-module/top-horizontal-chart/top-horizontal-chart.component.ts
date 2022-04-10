import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../shared-module/custom-forms/base-input-field';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { MultiSelectCheckboxDropdownSmallField } from '../multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import { IBarChartOptions } from 'chartist';
import * as Chartist from 'chartist';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';
import { Utility } from '../../_helper/utils';
import { toDate, startOfYear, startOfMonth } from 'date-fns';
import { ChartEvent, ChartType } from 'ng-chartist';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';
import * as ChartistTooltip from '../../../assets/js/chartist-plugin-tooltip';
import { MixpanelService } from '../../_services/mixpanel.service';

@Component({
  selector: 'app-top-horizontal-chart',
  templateUrl: './top-horizontal-chart.component.html',
  styleUrls: ['./top-horizontal-chart.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopHorizontalChartComponent implements OnInit {
  type: ChartType = 'Bar';
  initialLoad: boolean = false;
  resultArrived: boolean = false;

  @Output() public expandDashboardGraph = new EventEmitter();

  currentYear = new Date().getFullYear();
  selectedYear = String(new Date().getFullYear()).concat(' (This year)');
  currencyFormat: string;

  uiElement__name = 'top-horizontal-chart';

  /* Dropdown Metric Options */
  dropdownDimensions = []
  selectedDimension;
  dimensionsLoaded: boolean = false;

  /* Filter Form */
  dateRangeOpen = false;
  filterForm: FormGroup;
  filterField: BaseInputField<any>[];

  defaultParams = {
    "report_parameters": {
      "time_dimension": "year",
      "date_range": {
        "start_date": '',
        "end_date": ''
      },
      "dimensions": [],
      "dimension_filters": [],
      "metrics": [
        "delivered_revenue"
      ],
      "order_by": [
        {
          "field_name": "delivered_revenue__sum",
          "sort_order": "descending"
        }
      ],
      "pagination": {
        "limit": 5,
        "offset": 0
      }
    }
  }

  expand: boolean = false;
  resultEmpty = [true, true, true];
  revenueGraphOptions: IBarChartOptions = {
    horizontalBars: true,
    height: '358px',
    width: '100%',
    axisY: {
      showGrid: false,
      scaleMinSpace: 1,
      labelInterpolationFnc: (value) => {
        let returnedStyle = this.getOvalStyle(Math.floor(Math.random() * 3));
        let wrapperClass = this.expand ? 'expanded-wrapper' : 'horizontal-chart-indicator-wrapper';

        if (value) {
          if (value.length > 30)
            return '<div class="' + wrapperClass + '"><span class="horizontal-chart-oval sbh-10 text-uppercase d-flex align-items-center justify-content-center" style=' + returnedStyle + '>' + value.slice(0, 1) + '</span>' + '<span class="w-color t-10 horizontal-chart-indicator cursor text-nowrap chart-tooltip top-0" id="' + value + '">' + value.substring(0, 20).concat('...', value.substring(value.length - 3, value.length)) + '</span></div>';
          else
            return '<div class="' + wrapperClass + '"><span class="horizontal-chart-oval sbh-10 text-uppercase d-flex align-items-center justify-content-center" style=' + returnedStyle + '>' + value.slice(0, 1) + '</span>' + '<span class="w-color t-10 horizontal-chart-indicator">' + value + '</span></div>'

        }
      }
    },
    plugins: [
      ChartistHTMLLabels(),
      ChartistTooltip()
    ]
  };
  revenueGraphData = [
    {
      series: [],
      labels: [],
      options: Object.assign({}, this.revenueGraphOptions)
    },
    {
      series: [],
      labels: [],
      options: Object.assign({}, this.revenueGraphOptions)
    },
    {
      series: [],
      labels: [],
      options: Object.assign({}, this.revenueGraphOptions)
    }];
  resultData = [];
  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      /* Set lower line to solid dash */

      for (let i = 0; i < this.revenueGraphData.length; i++) {
        let left_line = Array.from(document.querySelectorAll(`.top-horizontal-chart .bar-series-${i} .ct-grid.ct-horizontal`) as NodeListOf<any>)[0];
        if (left_line) {
          left_line.style.stroke = '#1a1c2a';
          left_line.style.strokeDasharray = '0';
          left_line.style.opacity = '1'
        }
      }

      if (data.type === 'bar') {
        let max_currency = Math.max.apply(null, data.series.actualData);
        max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);

        let current_index = this.revenueGraphData.findIndex(item => item.series[0]['name'].value === data.series.name.value);

        if (this.revenueGraphData[current_index]['labels'][data.index]) {
          if (data.series.name.id === 0) {
            if (data.x2 - data.x1 === 0) {
              data.group.elem('text', {
                x: data.x1 + 14,
                y: ((data.y1 + data.y2) / 2) + 3,
                style: 'text-anchor: middle;fill: #fff; font-size: 10px; font-weight: 500'
              }).text(data.value.x + max_currency.symbol);
            } else if (data.x2 - data.x1 >= 40) {
              data.group.elem('text', {
                x: data.x1 + 24,
                y: ((data.y1 + data.y2) / 2) + 3,
                style: 'text-anchor: middle;fill: #2f325a; font-size: 10px; font-weight: 500'
              }).text(data.value.x + max_currency.symbol);
            } else {
              data.group.elem('text', {
                x: data.x2 + 20,
                y: ((data.y1 + data.y2) / 2) + 3,
                style: 'text-anchor: middle;fill: #fff; font-size: 10px; font-weight: 500'
              }).text(data.value.x + max_currency.symbol);
            }
          } else {
            if (data.x2 - data.x1 === 0) {
              data.group.elem('text', {
                x: data.x1 + 14,
                y: ((data.y1 + data.y2) / 2) + 3,
                style: 'text-anchor: middle;fill: #fff; font-size: 10px; font-weight: 500'
              }).text(data.value.x + max_currency.symbol);
            } else if (data.x2 - data.x1 >= 40) {
              data.group.elem('text', {
                x: data.x1 + 24,
                y: ((data.y1 + data.y2) / 2) + 3,
                style: 'text-anchor: middle;fill: #fff; font-size: 10px; font-weight: 500'
              }).text(data.value.x + max_currency.symbol);
            } else {
              data.group.elem('text', {
                x: data.x2 + 20,
                y: ((data.y1 + data.y2) / 2) + 3,
                style: 'text-anchor: middle;fill: #fff; font-size: 10px; font-weight: 500'
              }).text(data.value.x + max_currency.symbol);
            }
          }

          if (data.value.x > 0) {
            // Rounded bars
            data.group.append(new Chartist.Svg('rect', {
              x: data.x2 - 2,
              y: data.y2 - 11,
              height: 22,
              width: 4,
              rx: 2,
              ry: 2,
              fill: ''
            }, 'ct-bar-top'));
          }
        }
      }
    }
  }
  disabled = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, private fieldCS: FieldControlService, 
    private cdr: ChangeDetectorRef, private preference: PrefrencesService,
    private mixpanelService: MixpanelService) {
    this.selectedYear = String(new Date().getFullYear()).concat(' (This year)');
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallField({
        key: 'year-top-brand',
        label: 'YEAR',
        url: '',
        placeHolder: 'Search Year',
        maxCheckAble: 3,
        options: { 'id': 0, 'name': this.selectedYear, 'value': this.currentYear }
      })
    ];
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['year-top-brand'].setValue([
      { 'id': 0, 'name': (this.currentYear).toString(), 'value': this.currentYear },
      { 'id': 1, 'name': (this.currentYear - 1).toString(), 'value': this.currentYear - 1 },
      { 'id': 2, 'name': (this.currentYear - 2).toString(), 'value': this.currentYear - 2 }
    ]);
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });

    // Set start and end dates
    this.defaultParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
    this.defaultParams.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];

    // Get Dimension Filter Options
    let params = 'label,value';
    this.apiService.getDropdownOptions(params, 'uiElement__name='+this.uiElement__name).subscribe(result => {
      this.dropdownDimensions = result;
      this.selectedDimension = this.dropdownDimensions[0];
      this.dimensionsLoaded = true;
      this.changeDimension(this.dropdownDimensions[0]);
    })

  }

  toggleExpand() {
    this.expand = !this.expand;
    this.resultArrived = false;
    this.toggleMonthAndYear(true);
    this.expandDashboardGraph.emit();
    this.revenueGraphData.forEach(chart => {
      chart.options.height = this.expand ? '598px' : '358px';
    });
  }

  changeDimension(value) {
    this.selectedDimension = value;
    this.defaultParams.report_parameters.dimensions = [this.selectedDimension.value];

    // Add null filter
    let dimensionFilters = [];
    let nullFilter = {
      'field': this.selectedDimension.value,
      'value': null,
      'operator_string': '=',
      'include': false
    };
    dimensionFilters.push(nullFilter);
    this.defaultParams.report_parameters.dimension_filters = [
      {
        'filters': dimensionFilters,
      }
    ]

    this.changeDateRange();
  }

  toggleMonthAndYear(isYearly) {
    if (isYearly) {
      this.defaultParams.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.defaultParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
      this.defaultParams.report_parameters.time_dimension = 'year';
    } else {
      this.defaultParams.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.defaultParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
      this.defaultParams.report_parameters.time_dimension = 'monthly';
    }
    this.changeDateRange();
  }


  changeDateRange() {
    this.dateRangeOpen = false;
    this.resultArrived = false;
    this.resultEmpty = [true, true, true];
    this.disabled = true;
    // Clear out all series data. 
    this.revenueGraphData.forEach(chart => {
      chart.series = [];
      chart.labels = [];
    })

    if (this.filterForm.controls['year-top-brand'].value.length > 1) {
      this.selectedYear = this.filterForm.controls['year-top-brand'].value.length + ' years';
    } else {
      this.selectedYear = this.filterForm.controls['year-top-brand'].value[0].name;
    }

    let selectedYears = this.filterForm.controls['year-top-brand'].value;

    selectedYears.sort((a, b) => b.value - a.value);

    // Make defaultParams for each of the years and call the API.

    for (let i = 0; i < selectedYears.length; i++) {
      let params = Object.assign({}, this.defaultParams);

      /* Check if the year is prior to current year */
      let currentYear = new Date().getFullYear();

      if (i === 0 && !this.expand) {
        this.defaultParams.report_parameters.pagination.limit = 5;
        this.getData(params, selectedYears[i], i);
      } else if (this.expand) {
        let today = new Date();
        if (selectedYears[i].value < currentYear) {
          // Year-To-Date is selected
          if (this.defaultParams.report_parameters.time_dimension === 'year') {
            params.report_parameters.date_range.start_date = selectedYears[i].value + '-01-01';
            params.report_parameters.date_range.end_date = selectedYears[i].value + '-12-31';
          } else {
            // MTD is selected.
            today.setFullYear(selectedYears[i].value);
            params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(today))).split('T')[0];
            params.report_parameters.date_range.end_date = new Date(new Date().setFullYear(selectedYears[i].value)).toISOString().split('T')[0];
          }
        } else {
          if (this.defaultParams.report_parameters.time_dimension === 'year') {
            params.report_parameters.date_range.start_date = selectedYears[i].value + '-01-01';
            params.report_parameters.date_range.end_date = new Date(today.getTime() - today.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
          } else {
            // MTD is selected.
            params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
            params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
          }
        }

        this.defaultParams.report_parameters.pagination.limit = 10;
        this.getData(params, selectedYears[i], i);
      }
    }

  }

  // Reset All Filters
  resetFilters() {
    this.filterForm.controls['year-top-brand'].setValue([
      { 'id': 0, 'name': (this.currentYear).toString(), 'value': this.currentYear },
      { 'id': 1, 'name': (this.currentYear - 1).toString(), 'value': this.currentYear - 1 },
      { 'id': 2, 'name': (this.currentYear - 2).toString(), 'value': this.currentYear - 2 }
    ]);
    this.changeDateRange();
  }

  getData(passedParams, passedYear, index) {
    this.startTime = new Date().getTime();
    this.apiService.getDashboardMetrics(passedParams).toPromise().then(result => {
      if (result.length === 0) {
        this.resultEmpty[index] = true;
      } else {
        this.resultEmpty[index] = false;
      }

      this.revenueGraphData[index].series = [];
      this.revenueGraphData[index].labels = [];

      let newGraphLabels = [];

      /* If this is the first graph, add labels */
      if (this.revenueGraphData[index]['series'].length === 0) {
        result.forEach(x => { if (x[this.selectedDimension.value]) { newGraphLabels.push(x[this.selectedDimension.value]) } });
        this.revenueGraphData[index]['labels'] = newGraphLabels;
      } else {
        result.forEach(x => { if (x[this.selectedDimension.value]) { newGraphLabels.push(x[this.selectedDimension.value]) } });
        if (newGraphLabels.length > this.revenueGraphData[index]['labels'].length) {
          this.revenueGraphData[index]['labels'] = newGraphLabels;
        }
      }

      let revenueGraphList = [];
      result.forEach(x => { if (x[this.selectedDimension.value]) { revenueGraphList.push(x['delivered_revenue__sum']) } });

      /* Chart Ticks */
      let max_currency = Math.max.apply(null, revenueGraphList);
      max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);

      this.revenueGraphData[index]['series'].push({ actualData: revenueGraphList, name: passedYear, data: revenueGraphList.map(el => { return Number(NumberFormat.nFormatter(el, 2, this.currencyFormat, max_currency.si)) }) });

      if (this.revenueGraphData[index]['labels'].length < this.defaultParams.report_parameters.pagination.limit) {
        let diff = this.defaultParams.report_parameters.pagination.limit - this.revenueGraphData[index]['labels'].length;
        for (let i = 0; i < diff; i++) {
          this.revenueGraphData[index]['labels'].push('');
          this.revenueGraphData[index]['series'][0].data.push(0);
        }
      }

      this.revenueGraphData[index]['labels'] = this.revenueGraphData[index]['labels'].reverse();
      this.revenueGraphData[index]['series'][0].data = this.revenueGraphData[index]['series'][0].data.reverse();

      this.revenueGraphData[index]['options']['axisX'] = {
        showGrid: true,
        showLabel: true,
        labelInterpolationFnc: (value, index, labels) => {
          if (index === 0) {
            return '<span class="ct-label">' + value.toString() + max_currency.symbol + "</span>";
          } else {
            return '<span style="display:block; margin-left: -9px" class="ct-label">' + value.toString() + max_currency.symbol + "</span>";
          }
        }
      }

      if (this.expand) {
        this.revenueGraphData.forEach(chart => {
          chart.options.axisY.offset = 250;
        })
      } else {
        this.revenueGraphData.forEach(chart => {
          chart.options.axisY.offset = 200;
        })
      }

      setTimeout(() => {
        if (this.expand) {
          this.revenueGraphData.sort((a, b) => {
            if (a.series.length > 0 && b.series.length > 0) {
              return b.series[0]['name']['value'] - a.series[0]['name']['value'];
            }
          })
        }
        this.initialLoad = true;
        this.resultArrived = true;
        this.disabled = false;
        this.cdr.detectChanges();
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent();
      }, 1000);
    })
  }

  getOvalStyle(value) {
    let colors = [
      "background-color:#ff9800;color:#4d2e00",
      "background-color:#37defc;color:#11434c",
      "background-color:#ff5252;color:#ffffff",
    ];
    return colors[value]
  }

  ngOnInit() {
    this.changeDateRange();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Top: ' + this.selectedDimension.label, this.expand, this.startTime, this.endTime);
  }
}