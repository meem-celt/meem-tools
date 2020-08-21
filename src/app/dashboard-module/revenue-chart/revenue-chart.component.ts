import { Component, OnInit, Output, Input, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../shared-module/custom-forms/base-input-field';
import { ApiService } from '../../_services/api.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { MultiSelectCheckboxDropdownSmallField } from '../multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import { MultiSelectCheckboxDropdownSmallField as MultiSelectCheckboxDropdownSmallFieldSharedModule } from '../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import {
  ILineChartOptions,
} from 'chartist';
import * as Chartist from 'chartist';
import ChartistTooltip from 'chartist-plugin-tooltips-updated';
import { ChartType, ChartEvent } from 'ng-chartist';
import { NumberFormat } from '../../_utility/NumberFormat';

@Component({
  selector: 'app-revenue-chart',
  templateUrl: './revenue-chart.component.html',
  styleUrls: ['./revenue-chart.component.scss']
})
export class RevenueChartComponent implements OnInit {

  type: ChartType = 'Line';
  max: any;
  resultArrived: boolean = false;

  @Output() public expandDashboardGraph = new EventEmitter<{}>();

  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Targeted', value: 'target' },
    { label: 'Booked', value: 'bookedRevenue' },
    { label: 'Delivered', value: 'deliveredRevenue' }
  ]
  selectedMetric = this.dropdownMetrics[1];
  selectedYear = '2020 (This year)';

  /* Filter Form */
  dateRangeOpen = false;
  drilldownOpen = false;
  filterForm: FormGroup;
  filterField: BaseInputField<any>[];

  /* Dimension Filter Options */
  dimensionFilterOptions = [
    { label: 'None', value: '' },
    { label: 'Advertiser', value: 'advertiser' },
    { label: 'Brand', value: 'brand' },
    { label: 'Agency', value: 'agency' },
    { label: 'Sales Person', value: 'salesPerson' }
  ]
  selectedDimension = this.dimensionFilterOptions[0];
  selectedDrilldown = '';

  expand: boolean = false;
  defaultParams = {
    'report_parameters': {
      'time_dimension': 'monthly',
      'date_range': {
        'start_date': '2020-01-01',
        'end_date': '2020-08-09'
      },
      'dimensions': [
      ],
      'dimension_filters': [],
      'metrics': [this.selectedMetric.value],
      'order_by': [
        {
          'field_name': 'month'
        }
      ]
    }
  }

  revenueGraphData = { series: [], labels: [] };

  revenueGraphOptions: ILineChartOptions = {
    height: '298px',
    width: '100%',
    lineSmooth: false,
    axisX: {
      showGrid: false,
      labelInterpolationFnc: function (value, index, label) {
        const date = new Date(value.toString());
        return new Intl.DateTimeFormat('en', { month: 'short' }).format(date);
      }
    },
    plugins: [ChartistTooltip({
      class: 'db-tooltip',
      anchorToPoint: true,
      appendToBody: true,
      tooltipFnc: (x, y) =>  {
        if (x && y) {
          document.querySelector<HTMLElement>('.db-tooltip').style.display = 'block';
          return y + ' ' + this.max.symbol + '<br><span class="db-tooltip-text-class">REVENUE</span>';
        } else {
          document.querySelector<HTMLElement>('.db-tooltip').style.display = 'none';
        }
      }
    })]
  };

  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      /* Set lower line to solid dash */
      let lower_line = Array.from(document.querySelectorAll('.revenue-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      if (lower_line) {
        lower_line.style.strokeDasharray = '0';
        lower_line.style.opacity = '1'
      }
      if (data.type === 'point') {
        var circle = new Chartist.Svg('circle', {
          cx: [data.x],
          cy: [data.y],
          r: [5],
          'ct:value': data.value.y,
          'ct:meta': data.meta,
          style: 'pointer-events: all !important',
          class: 'ct-point',
        }, 'ct-area');

        data.element.replace(circle);

      }
    }
  }

  constructor(private apiService: ApiService, private fieldCS: FieldControlService, private cdr: ChangeDetectorRef) {
      this.filterField = [
        new MultiSelectCheckboxDropdownSmallField({
          key: 'year',
          label: 'YEAR',
          url: '',
          placeHolder: 'Select Year',
          maxCheckable: 3,
          options: { 'id': 0, 'name': '2020 (This year)', 'value': 2020 }
        })
      ];
      this.filterForm = this.fieldCS.toFormGroup(this.filterField);
      this.filterForm.controls['year'].setValue([{ 'id': 0, 'name': '2020 (This year)', 'value': 2020 }]);
      this.changeDateRange();
    }

  toggleExpand() {
      if (this.expand) {
        this.expand = false;
        this.revenueGraphOptions.height = '298px';
      } else {
        this.expand = true;
        this.revenueGraphOptions.height = '598px';
      }
      this.resultArrived = false;
      this.changeDateRange();
      this.expandDashboardGraph.emit({ component: 'revenue-chart', expand: this.expand });
    }

  // Reset All Filters
  resetFilters() {
      this.changeMetric(this.dropdownMetrics[1]);
      this.changeDimension(this.dimensionFilterOptions[0]);
      this.defaultParams.report_parameters.dimension_filters = [];
      this.filterField = [
        new MultiSelectCheckboxDropdownSmallField({
          key: 'year',
          label: 'YEAR',
          url: '',
          placeHolder: 'Select Year',
          maxCheckable: 3,
          options: { 'id': 0, 'name': '2020 (This year)', 'value': 2020 }
        })
      ];
      this.filterForm = this.fieldCS.toFormGroup(this.filterField);
      this.filterForm.controls['year'].setValue([{ 'id': 0, 'name': '2020 (This year)', 'value': 2020 }]);
      this.selectedDrilldown = '';
    }

  changeDateRange() {
      this.dateRangeOpen = false;
      this.resultArrived = false;
      // Clear out all series data. 
      this.revenueGraphData.series = [];
      this.revenueGraphData.labels = [];

      if (this.filterForm.controls['year'].value.length > 1) {
        this.selectedYear = this.filterForm.controls['year'].value.length + ' years selected';
      } else {
        this.selectedYear = this.filterForm.controls['year'].value[0].name;
      }

      let selectedYears = this.filterForm.controls['year'].value;

      // Make defaultParams for each of the years and call the API.
      selectedYears.forEach(year => {
        let params = Object.assign({}, this.defaultParams);

        /* Check if the year is prior to current year */
        let currentYear = new Date().getFullYear();

        if (year.value < currentYear) {
          params.report_parameters.date_range.start_date = year.value + '-01-01';
          params.report_parameters.date_range.end_date = year.value + '-12-31';
        } else {
          let today = new Date();
          params.report_parameters.date_range.start_date = year.value + '-01-01';
          params.report_parameters.date_range.end_date = new Date(today.getTime() - today.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
        }
        this.getData(params, year);
      })
    }

  changeMetric(value) {
      this.selectedMetric = value;
      this.defaultParams.report_parameters.metrics = [this.selectedMetric.value];
      this.changeDateRange();
    }

  updateFilterField(newFilter) {
      let currentYearValue = this.filterForm.controls['year'].value;

      console.log(this.filterForm, this.filterField, 'aaa');

      this.filterField.push(
        new MultiSelectCheckboxDropdownSmallFieldSharedModule({
          key: 'name',
          label: 'name',
          url: `core/${newFilter}/?fields=id,name&`,
          placeHolder: `Select ${newFilter}`,
          options: { 'id': 0, 'name': 'All' }
        })
      )
      this.filterForm = this.fieldCS.toFormGroup(this.filterField);
      this.filterForm.controls['year'].setValue(currentYearValue);
      this.filterForm.controls['name'].setValue([{ 'id': 0, 'name': 'All' }])
      this.cdr.detectChanges();
    }

  changeDimension(value) {
      this.selectedDimension = value;

      if (value !== '') {
        this.defaultParams.report_parameters.dimensions = [this.selectedDimension.value];
      } else {
        this.defaultParams.report_parameters.dimensions = [];
      }

      // Reset the filter fields.
      this.filterField = [
        new MultiSelectCheckboxDropdownSmallField({
          key: 'year',
          label: 'YEAR',
          url: '',
          placeHolder: 'Select Year',
          maxCheckable: 3,
          options: { 'id': 0, 'name': '2020 (This year)', 'value': 2020 }
        })
      ];

      this.updateFilterField(this.selectedDimension.value);
      this.changeDrilldownOptions();
    }

  reduceResponse(data) {
      // Get all months.
      let refinedData = [];
      let months = data.map(item => item.monthly);
      months = months.filter((v, i, a) => a.indexOf(v) === i).sort();
      months.forEach(month => {
        let currentMonthData = data.filter(obj => obj.monthly === month);
        let totalForMonth = currentMonthData.reduce((accumulator, data) => {
          return accumulator + data[this.selectedMetric.value + '__sum'];
        }, 0);

        let dataObj = {};
        dataObj['monthly'] = month;
        dataObj[this.selectedMetric.value + '__sum'] = totalForMonth;

        refinedData.push(dataObj);
      })
      return refinedData;
    }

  changeDrilldownOptions() {
      this.drilldownOpen = false;
      let dimensionFilters = [];

      if (this.filterForm.controls['name'].value.length > 1) {
        this.selectedDrilldown = this.filterForm.controls['name'].value.length + ' ' + this.selectedDimension.value + 's selected';
      } else {
        this.selectedDrilldown = this.filterForm.controls['name'].value[0].name;
      }

      if (this.selectedDrilldown !== 'All') {
        this.filterForm.controls['name'].value.forEach(val => {
          let filter = {
            'field': this.selectedDimension.value + '__id',
            'value': val.id,
            'operator_string': '=',
            'include': true
          }
          dimensionFilters.push(filter);
        })

        this.defaultParams.report_parameters.dimension_filters = [
          {
            'filters': dimensionFilters,
            'operator_string': 'or'
          }
        ]
      }

      this.changeDateRange();
    }

  getData(passedParams, passedYear) {
      this.apiService.getDashboardMetrics(passedParams).subscribe(result => {

        // If a dimension has been selected, we need to refine the API response further.
        if (this.defaultParams.report_parameters.dimensions.length > 0) {
          result = this.reduceResponse(result);
        }

        let newGraphLabels = [];
        /* If this is the first graph, add labels */
        if (this.revenueGraphData.series.length === 0) {
          newGraphLabels = result.map(x => x.monthly.split('-')[1] + '-' + x.monthly.split('-')[2]).sort();
          this.revenueGraphData.labels = newGraphLabels;
        } else {
          newGraphLabels = result.map(x => x.monthly.split('-')[1] + '-' + x.monthly.split('-')[2]).sort();
          if (newGraphLabels.length > this.revenueGraphData.labels.length) {
            this.revenueGraphData.labels = newGraphLabels;
          }
        }

        let revenueGraphList = result.map(x => x[this.selectedMetric.value + '__sum']);

        /* Chart Ticks */
        this.max = Math.max.apply(null, revenueGraphList);
        this.max = NumberFormat.nFormatter(this.max, 2, 'en-US');

        this.revenueGraphData.series.push({ "name": passedYear.value, "data": revenueGraphList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', this.max.si)) }) });
        this.revenueGraphOptions.axisY = {
          labelInterpolationFnc: (value, index, label) =>  {
            return value.toString() + ' ' + this.max.symbol;
          }
        }
        setTimeout(() => {
          this.revenueGraphData.series.sort((a, b) => b.name - a.name);
          this.resultArrived = true;
          this.cdr.detectChanges();
        }, 1000);
      })
    }

  ngOnInit() { }
  }