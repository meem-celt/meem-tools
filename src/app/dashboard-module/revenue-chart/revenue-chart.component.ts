import { Component, OnInit, Output, Input, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { ApiService } from '../../_services/api.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { MultiSelectCheckboxDropdownSmallField } from '../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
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
  };

  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      if (data.type === 'label' && data.axis === 'x') {
        // We just offset the label X position to be in the middle between the current and next axis grid
        data.element.attr({
          dx: data.x + data.space / 2
        });
      }
      /* Set lower line to solid dash */
      let lower_line = Array.from(document.querySelectorAll('.revenue-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      if (lower_line) {
        lower_line.style.strokeDasharray = '0';
        lower_line.style.opacity = '1'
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
        maxCheckAble: '3',
        options: { 'id': 0, 'name': '2020 (This year)', 'value': 2020 }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'username',
        label: 'USERNAME',
        url: 'core/advertiser/?fields=id,name&',
        placeHolder: 'Select Advertiser',
        options: { 'id': 0, 'name': 'All' }
      })
    ];
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['year'].setValue([{ 'id': 0, 'name': '2020 (This year)', 'value': 2020 }])
    this.changeDateRange();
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

  changeDateRange() {
    this.resultArrived = false;
    // Clear out all series data. 
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];

    if (this.filterForm.controls['year'].value.length > 1) {
      this.selectedYear = this.filterForm.controls['year'].value.length + ' items selected';
    } else {
      this.selectedYear = this.filterForm.controls['year'].value[0].name;
    }

    let selectedYears = this.filterForm.controls['year'].value;

    // Make defaultParams for each of the years and call the API.
    selectedYears.forEach(year => {
      let params = this.defaultParams;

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
      this.getData(params);
    })
  }

  changeMetric(value) {
    this.selectedMetric = value;
    this.defaultParams.report_parameters.metrics = [this.selectedMetric.value];
    this.changeDateRange();
  }

  updateFilterField(newFilter) {

    let currentYearValue = this.filterForm.controls['year'].value;

    this.filterField.pop();
    this.filterField.push(
      new MultiSelectCheckboxDropdownSmallField({
        key: 'username',
        label: 'USERNAME',
        url: `core/${newFilter}/?fields=id,name&`,
        placeHolder: `Select ${newFilter}`,
        options: { 'id': 0, 'name': 'All' }
      })
    )
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['year'].setValue(currentYearValue);
  }

  changeDimension(value) {
    this.selectedDimension = value;
    this.defaultParams.report_parameters.dimensions = [this.selectedDimension.value];
    this.updateFilterField(this.selectedDimension.value);
    this.changeDateRange();
  }

  getData(params) {
    this.apiService.getDashboardMetrics(params).subscribe(result => {
      this.resultArrived = true;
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
      let max = Math.max.apply(null, revenueGraphList);
      max = NumberFormat.nFormatter(max, 2, 'en-US');

      this.revenueGraphData.series.push(revenueGraphList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', max.si)) }));
      this.revenueGraphOptions.axisY = {
        labelInterpolationFnc: function (value, index, label) {
          return value.toString() + max.symbol;
        }
      }
      if (this.dashboardExpand) {
        this.revenueGraphOptions.height = '598px';
      } else {
        this.revenueGraphOptions.height = '298px';
      }
      this.cdr.detectChanges();
    })
  }

  ngOnInit() { }
}