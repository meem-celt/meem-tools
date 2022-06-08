import { Component, Output, EventEmitter, ChangeDetectorRef, Input, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { ChartType, ChartEvent } from 'ng-chartist';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { ILineChartOptions } from 'chartist';
import * as Chartist from 'chartist';
import * as ChartistVerticalHint from '../../../../assets/js/chartist-plugin-verticalhint';
import * as ChartistTooltip from '../../../../assets/js/chartist-plugin-tooltip';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { MultiSelectCheckboxDropdownSmallField } from 'src/app/shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import { MultiSelectCheckboxDropdownSmallField as MultiSelectCheckboxDropdownSmallFieldSharedModule } from '../../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import { Utility } from 'src/app/_helper/utils';
import { toDate, startOfYear, add, format, addMonths, isSameYear} from 'date-fns';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { MixpanelService } from '../../../_services/mixpanel.service';
import { DashboardUtilService } from '../../../_services/dashboard-util.service';

@Component({
  selector: 'app-revenue-line-daily',
  templateUrl: './revenue-line-daily.component.html',
  styleUrls: ['./revenue-line-daily.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RevenueLineDailyComponent {
  type: ChartType = 'Line';
  max_currency: any;
  initialLoad: boolean = false;
  resultArrived: boolean = false;
  @Input() selectedMetrics;
  @Input() graphHeight;
  @Input() overallParams;
  @Output() public isResultArrived = new EventEmitter<{}>();
  @Output() public optionChanged = new EventEmitter<{}>();
  @Input() selectedDimensionMetric;
  @Output() public changedDimensionMetric = new EventEmitter<any>();

  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Target', value: 'target' },
    { label: 'In-System Booked', value: 'booked_revenue' },
    { label: 'Net Delivered', value: 'delivered_revenue' },
    { label: 'Gross Delivered', value: 'gross_delivered_revenue' }
  ]

  uiElement__name = 'revenue-daily-line-chart';

  /* Dimension Filter Options */
  dimensionFilterOptions = [];
  selectedDimension;
  dimensionsLoaded: boolean = false;

  selectedMetric = this.dropdownMetrics[2];
  currentYear = new Date().getFullYear();
  selectedYear = "Last 1 Year";
  lastYear = new Date();
  lastYearGraph: boolean = true;
  currencyFormat: string;
  disableNextRangeButton = true;
  disablePrevRangeButton = false;
  isRightIconHidden = true;
  isLeftIconHidden = false;
  /* Filter Form */
  dateRangeOpen = false;
  drilldownOpen = false;
  regionOpen = false;
  filterForm: FormGroup;
  filterField: BaseInputField<any>[];

  selectedDrilldown = '';
  selectedRegion = 'All Regions';
  showRegionDropdown: boolean = false;
  selectedFilters = {
    dimension : {},
    region : [],
    drillDown : [],
    year : [],
    month: []
  }

  expand: boolean = false;
  resultEmpty: boolean = false;
  resultTotal: number = 0;
  defaultParams = {
    'report_parameters': {
      'time_dimension': 'monthly',
      'date_range': {
        'start_date': '',
        'end_date': ''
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
    height: '268px',
    width: '100%',
    low: 0,
    axisX: {
      showGrid: true,
      labelOffset: { x: -8 },
    },
    lineSmooth: Chartist.Interpolation.cardinal({
      fillHoles: true,
      tension: 0
    }),
    plugins: [ChartistTooltip({
      class: 'db-tooltip',
      anchorToPoint: true,
      appendToBody: true,
      tooltipFnc: (meta, y, index) => {
        let tooltips = document.querySelectorAll<HTMLElement>('g > .svg-tooltip-revenue' + meta + '-' + index);
        if (y) {
          if (tooltips[index]) {
            tooltips[index].style.visibility = 'visible';
          } else {
            for (let i = 0; i <= tooltips.length - 1; i++) {
              if ((tooltips[i].firstChild as HTMLElement).getAttribute('ct:value') === y) {
                tooltips[i].style.visibility = 'visible';
              }
            }
          }
          document.querySelector<HTMLElement>('.db-tooltip').style.visibility = 'visible';
          document.querySelector<HTMLElement>('.db-tooltip').style.width = '84px';
          document.querySelector<HTMLElement>('.db-tooltip').style.height = '67px';
          document.querySelector<HTMLElement>('.db-tooltip').style.padding = '16px';
          return y + ' ' + this.max_currency.symbol + '<br><span class="db-tooltip-text-class">REVENUE</span>';
        } else {
          // Toggle visibility of all tooltips.
          for (let i = 0; i < 3; i++) {
            let tooltips = document.querySelectorAll<HTMLElement>('g > .revenue-line' + i);
            tooltips.forEach(tooltip => tooltip.style.visibility = 'hidden');
          }
          document.querySelector<HTMLElement>('.db-tooltip').style.visibility = 'hidden';
          document.querySelector<HTMLElement>('.db-tooltip').style.width = '0';
          document.querySelector<HTMLElement>('.db-tooltip').style.height = '0';
          document.querySelector<HTMLElement>('.db-tooltip').style.padding = '0';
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
        var group;
        group = new Chartist.Svg('g', {
          style: (data.series.data.filter(el => el >= 0).length > 1 ? 'visibility:hidden' : '')
        }, 'svg-tooltip-revenue' + data.seriesIndex + '-' + data.index + ' ' + 'revenue-line' + data.seriesIndex);

        var circle = new Chartist.Svg('circle', {
          cx: [data.x],
          cy: [data.y],
          r: [5],
          'ct:index': data.index,
          'ct:value': data.value.y,
          'ct:meta': data.seriesIndex,
          style: 'pointer-events: all !important;' + (data.series.data.filter(el => el >= 0).length > 1 ? '' : 'visibility: visible !important'),
          class: 'ct-custom-point',
        }, 'ct-area');


        var rect = new Chartist.Svg('line', {
          x1: data.x,
          x2: data.x,
          y1: data.y + 7,
          y2: data.axisY.chartRect.y1,
          'ct:index': data.index,
          style: 'pointer-events:all !important;stroke: #228cff;stroke-width:1;',
        }, 'ct-area')

        group.append(circle);
        group.append(rect);
        data.element.replace(group);
      }
    }
  }
  yearly = true;
  retained_dimension_filters;
  totalDataFecth = 0;
  selectedYears;

  firstRun = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private apiService: ApiService,
    private fieldCS: FieldControlService, 
    private cdr: ChangeDetectorRef,
    private preference: PrefrencesService,
    private mixpanelService: MixpanelService,
    private dashboardUtil: DashboardUtilService

    ) {
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallField({
        key: 'year',
        label: 'YEAR',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name': "Last 1 Year", 'value': this.lastYear.getFullYear() },
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'dimension',
        label: 'DIMENSION',
        url: '',
        placeHolder: '',
        maxCheckAble: 1
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'month',
        label: 'MONTH',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: {},
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'region',
        label: 'REGION',
        url: `core/salesRegion/?fields=id,name&__isnull=false&`,
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name': 'All Regions' },
        metaData: { 'isProgrammatic': true },
        toggle: true
      }),
    ];
    this.lastYear = addMonths(this.lastYear, -12);
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['year'].setValue([{ 'id': 0, 'name': "Last 1 Year", 'value': this.lastYear.getFullYear() }]);
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });

    // Set start and end dates
    this.defaultParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
    this.defaultParams.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
    // Get Dimension Filter Options
    let params = 'label,value,filter_value,plural_form,url_field';
    this.apiService.getDropdownOptions(params, 'uiElement__name='+this.uiElement__name).subscribe(result => {
      this.dimensionFilterOptions = result;
      if (!this.selectedDimension) {
        this.selectedDimension = this.dimensionFilterOptions[0];
      }
      this.dimensionsLoaded = true;
      if (!this.firstRun) {
        this.firstRun = true;
        this.changeDimension(this.selectedDimension);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.selectedMetrics && changes.selectedMetrics.currentValue !== undefined && this.dimensionsLoaded) {
      this.defaultParams.report_parameters.metrics = [changes.selectedMetrics.currentValue.value];
      // retain selected filters
      if (changes.overallParams && changes.overallParams.currentValue !== undefined) {
        this.filterField[0]['toggle'] = true;
        this.filterForm.controls['year'].setValue(changes.overallParams.currentValue.date_range);
        this.retained_dimension_filters = changes.overallParams.currentValue.dimension_filters;
        this.selectedMetric = changes.selectedMetrics.currentValue;
        if (changes.overallParams.currentValue.dimensions && !changes.overallParams.currentValue.dimensions['value']) {
          this.changeDimension(this.selectedDimension);
        } else {
          this.changeDimension(changes.overallParams.currentValue.dimensions);
        }
      } else {
        this.selectedMetric = changes.selectedMetrics.currentValue;
        this.changeDimension(this.selectedDimension);
      }
    }
    if (changes.graphHeight && changes.graphHeight.currentValue !== undefined) {
      if (!changes.overallParams) {
        this.revenueGraphOptions.height = changes.graphHeight.currentValue;
        this.changeDateRange();
      } else {
        this.revenueGraphOptions.height = changes.graphHeight.currentValue;
      }
    }

    if (changes.selectedDimensionMetric && changes.selectedDimensionMetric.currentValue && !changes.selectedDimensionMetric.previousValue && !this.firstRun) { 
      this.resetFilters(true);
      this.firstRun = true;

      if(changes.selectedMetrics && changes.selectedMetrics.currentValue !== undefined) {
        this.defaultParams.report_parameters.metrics = [changes.selectedMetrics.currentValue.value];
        this.selectedMetric = changes.selectedMetrics.currentValue;
      }

      if(changes.selectedDimensionMetric.currentValue['region']?.length) {
        this.filterForm.controls['region'].setValue(changes.selectedDimensionMetric.currentValue['region']);
      }
     
      if(changes.selectedDimensionMetric.currentValue['year']?.length) {
        this.filterForm.controls['year'].setValue(changes.selectedDimensionMetric.currentValue['year']);
      }

      this.selectedDimension = changes.selectedDimensionMetric.currentValue['dimension'];
      this.updateFilterField(this.selectedDimension);
      if(this.filterForm.controls['region']?.value?.length) {
        this.changeSalesRegion();
      }

      if(changes.selectedDimensionMetric.currentValue['drillDown']?.length) {
        this.filterForm.controls['name'].setValue(changes.selectedDimensionMetric.currentValue['drillDown']);
      }

      this.selectedFilters.month = changes.selectedDimensionMetric.currentValue['month'];
      this.changeDimension(changes.selectedDimensionMetric.currentValue['dimension']);
    }
  }

  // Reset All Filters
  resetFilters(callOnToggle = false) {
    this.resetDate();
    this.selectedYear =  "Last 1 Year";
    this.selectedMetric = this.dropdownMetrics[2];
    this.selectedDimension = this.dimensionFilterOptions[0];
    this.defaultParams.report_parameters.dimension_filters = [];
    this.defaultParams.report_parameters.metrics = [this.selectedMetric.value];
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallField({
        key: 'year',
        label: 'YEAR',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name':  "Last 1 Year", 'value': this.lastYear.getFullYear() },
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'dimension',
        label: 'DIMENSION',
        url: '',
        placeHolder: '',
        maxCheckAble: 1
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'month',
        label: 'MONTH',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: {},
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'region',
        label: 'REGION',
        url: `core/salesRegion/?fields=id,name&__isnull=false&`,
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name': 'All Regions' },
        metaData: { 'isProgrammatic': true },
        toggle: true
      }),
    ];
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['year'].setValue([{ 'id': 0, 'name': "Last 1 Year", 'value': this.lastYear.getFullYear() }]);
    this.filterForm.controls['region'].setValue([{ 'id': 0, 'name': 'All Regions'}]);
    this.selectedDrilldown = 'All';
    this.selectedRegion = "All Regions";
    if(!callOnToggle) {
      this.changeDimension(this.selectedDimension);
      this.optionChanged.emit(this.selectedMetric);
    }
  }

  actionPerformed(dir) {
    if (dir === 'prevDateRange' && !this.disablePrevRangeButton) {
      this.disableNextRangeButton = false;
      this.isRightIconHidden = false;
      this.lastYear = addMonths(this.lastYear, -12);
      this.filterForm.controls['year'].value[0].value = this.lastYear.getFullYear();
      if (this.lastYear.getFullYear() <= 2017) {
        this.disablePrevRangeButton = true;
        this.isLeftIconHidden = true;
      }
      this.changeDateRange();
    } else if (dir === 'nextDateRange' && !this.disableNextRangeButton) {
      this.disablePrevRangeButton = false;
      this.isLeftIconHidden = false;
      this.lastYear = addMonths(this.lastYear, 12);
      this.filterForm.controls['year'].value[0].value = this.lastYear.getFullYear();
      this.changeDateRange();
      let currentYear = addMonths(new Date(), -12);
      if (this.lastYear.getFullYear() === currentYear.getFullYear()) {
        this.disableNextRangeButton = true;
        this.isRightIconHidden = true;
      }
    }
  }

  applyChanges() {
    this.resetDate();
    this.emitFilters();
    this.changeDateRange();
  }

  changeDateRange() {
    this.dateRangeOpen = false;
    this.resultArrived = false;
    // Clear out all series data. 
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];
    this.totalDataFecth = 0;

    if (this.filterForm.controls['year'].value.length > 1) {
      this.selectedYear = this.filterForm.controls['year'].value.length + ' years';
    } else {
      this.selectedYear = this.filterForm.controls['year'].value[0].name;
    }

    let selectedYears = this.filterForm.controls['year'].value;

    // Make defaultParams for each of the years and call the API.
    for (let i = 0; i < selectedYears.length; i++) {
      let params = Object.assign({}, this.defaultParams);
      
      params.report_parameters.date_range.start_date = selectedYears[i].value + '-01-01';
      params.report_parameters.date_range.end_date = selectedYears[i].value + '-12-31';

      /* Check if the year is prior to current year */
      if (selectedYears[i].name === "Last 1 Year") {
        this.lastYearGraph = true;
        const timeRange = this.dashboardUtil.getTimeRangeForLast1Year(this.lastYear);
        params.report_parameters.date_range.start_date = timeRange.start_date;
        params.report_parameters.date_range.end_date = timeRange.end_date;
      }
      else {
        this.lastYearGraph = false;
        params.report_parameters.date_range.start_date = selectedYears[i].value + '-01-01';
        params.report_parameters.date_range.end_date = selectedYears[i].value + '-12-31';
      }
      this.getData(params, selectedYears[i], selectedYears.length);
    }
  }

  changeMetric(value) {
    this.selectedMetric = value;
    this.defaultParams.report_parameters.metrics = [this.selectedMetric.value];
    this.changeDateRange();
  }

  updateFilterField(newFilter, changeFromTemplate=false) {
    if (newFilter.url_field) {
      newFilter = newFilter.url_field;
    } else {
      newFilter = newFilter.value;
    }

    let currentYearValue = this.filterForm.controls['year'].value;
    let currentRegionValue = this.filterForm.controls['region'].value;
    let currentNameValue = this.filterForm.controls['name']?.value? this.filterForm.controls['name']?.value : [{ 'id': 0, 'name': 'All' }];

    this.filterField.push(
      new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'name',
        label: 'name',
        url: `core/${newFilter}/?name__isnull=false&fields=id,name&`,
        placeHolder: `Search`,
        maxCheckAble: 1000,
        options: { 'id': 0, 'name': 'All' }
      })
    )

    let salesRegionFilter = '';
    if(this.filterForm.controls['region'].value?.length && this.filterForm.controls['region'].value?.id != 0) {
      salesRegionFilter = '&salesRegion__in=';

      this.filterForm.controls['region'].value.forEach(val => {
        if(val.id) {
          salesRegionFilter += val.id + ','
        }
      })
      salesRegionFilter = salesRegionFilter.slice(0, -1)
    }
    
    let nameBarIndex = this.filterField.findIndex(res => res.key == "name");
    if(nameBarIndex > -1) {
      this.filterField.splice(nameBarIndex, 1);
      this.filterField[nameBarIndex] = new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'name',
        label: 'name',
        url: `core/${newFilter}/?fields=id,name&__isnull=false${salesRegionFilter}&`,
        placeHolder: `Search`,
        maxCheckAble: 1000,
        options: { 'id': 0, 'name': 'All' }
      })
    }

    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['name'].reset();
    this.filterForm.controls['year'].setValue(currentYearValue);
    this.filterForm.controls['region'].setValue(currentRegionValue);
    this.filterForm.controls['name'].setValue(currentNameValue);
    if(changeFromTemplate) {
      this.filterForm.controls['region'].setValue([{ 'id': 0, 'name': 'All Regions'}]);
      this.filterForm.controls['name'].setValue([{ 'id': 0, 'name': 'All' }]);
      this.selectedRegion = "All Regions";
      this.selectedDrilldown = "All";
    }

    this.cdr.detectChanges();
  }

  changeDimension(value, changeFromTemplate=false) {
    this.selectedFilters.dimension = value;
    this.showRegionDropdown = false;
    if(value.plural_form == "salespersons") {
      this.showRegionDropdown = true;
    }
    
    this.selectedDimension = value;

    if (this.selectedDimension.value) {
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
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name':  "Last 1 Year", 'value': this.lastYear.getFullYear() },
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'dimension',
        label: 'DIMENSION',
        url: '',
        placeHolder: '',
        maxCheckAble: 1
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'month',
        label: 'MONTH',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: {},
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'region',
        label: 'REGION',
        url: `core/salesRegion/?fields=id,name&__isnull=false&`,
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name': 'All Regions' },
        metaData: { 'isProgrammatic': true },
        toggle: true
      }),
    ];

    if (this.selectedDimension.value) {
      this.updateFilterField(this.selectedDimension, changeFromTemplate);
      this.changeDrilldownOptions();
    } else {
      this.changeDateRange();
      this.emitFilters();
    }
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

    // Add null filter
    let nullFilter = {
      'field': this.selectedDimension.value,
      'value': null,
      'operator_string': '=',
      'include': false
    };

    if (this.filterForm.controls['name'].value.length > 1) {
      this.selectedDrilldown = this.filterForm.controls['name'].value.length + ' ' + this.selectedDimension.plural_form;
    } else {
      this.selectedDrilldown = this.filterForm.controls['name'].value[0]?.name;
      if (this.selectedDrilldown?.length > 15) {
        this.selectedDrilldown = this.selectedDrilldown.substring(0, 10).concat('...', this.selectedDrilldown.substring(this.selectedDrilldown.length - 3, this.selectedDrilldown.length))
      }
    }

    if (this.selectedDrilldown !== 'All') {
      this.filterForm.controls['name'].value.forEach(val => {
        let filter = {
          'field': this.selectedDimension.value,
          'value': val.id,
          'operator_string': '=',
          'include': true
        }
        dimensionFilters.push(filter);
      })
    } else {
      if(this.selectedRegion == "All Regions") {
        dimensionFilters.push(nullFilter);
      } else {
        this.filterForm.controls['region'].value.forEach(val => {
          let filter = {
            'field': "sales_person__salesRegion",
            'value': val.id,
            'operator_string': '=',
            'include': true
          }
          dimensionFilters.push(filter);
        })
      }
    }
    this.defaultParams.report_parameters.dimension_filters = [
      {
        'filters': dimensionFilters,
        'operator_string': 'or'
      }
    ]
    this.emitFilters();
    this.changeDateRange();
  }

  changeSalesRegion(changeFromTemplate = false) {
    if(!changeFromTemplate) {
      if(!this.filterForm.controls['region'].value || this.filterForm.controls['region'].value.length == 0){
        this.filterForm.controls['region'].setValue([{ 'id': 0, 'name': 'All Regions'}]);
      }
    }
    this.filterForm.controls['name'].setValue([{ 'id': 0, 'name': 'All' }]);
    this.selectedDrilldown = 'All'
    let dimensionFilters = [];
    this.regionOpen = false;

    if (this.filterForm.controls['region'].value.length > 1) {
      this.selectedRegion = this.filterForm.controls['region'].value.length + ' ' + 'salesregions';
    } else {
      this.selectedRegion = this.filterForm.controls['region'].value[0].name;
      if (this.selectedRegion.length > 15) {
        this.selectedRegion = this.selectedRegion.substring(0, 10).concat('...', this.selectedRegion.substring(this.selectedRegion.length - 3, this.selectedRegion.length))
      }
    }
    let nullFilter = {
      'field': this.selectedDimension.value,
      'value': null,
      'operator_string': '=',
      'include': false
    };
    this.defaultParams.report_parameters.dimensions = ["sales_person__user__name"];

    if(this.selectedRegion !== 'All Regions') {
      this.filterForm.controls['region'].value.forEach(val => {
        let filter = {
          'field': "sales_person__salesRegion",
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
    } else {
        dimensionFilters.push(nullFilter);
        this.defaultParams.report_parameters.dimension_filters = [
          {
            'filters': dimensionFilters,
          }
        ]
    }
    let salesRegionFilter = '';
    if(this.filterForm.controls['region'].value?.length && this.filterForm.controls['region'].value?.id != 0) {
      salesRegionFilter = '&salesRegion__in=';

      this.filterForm.controls['region'].value.forEach(val => {
        if(val.id) {
          salesRegionFilter += val.id + ','
        }
      })
      salesRegionFilter = salesRegionFilter.slice(0, -1)
    }

    let nameIndex = this.filterField.findIndex(res => res.key == "name");

    if(nameIndex > -1) {
      this.filterField.splice(nameIndex, 1);
      this.filterField[nameIndex] = new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'name',
        label: 'name',
        url: `core/salesPerson/?fields=id,name&__isnull=false${salesRegionFilter}&`,
        placeHolder: `Search`,
        maxCheckAble: 1000,
        options: { 'id': 0, 'name': 'All' }
      })
    } else {
      this.filterField.push(
        new MultiSelectCheckboxDropdownSmallFieldSharedModule({
          key: 'name',
          label: 'name',
          url: `core/salesPerson/?fields=id,name&__isnull=false${salesRegionFilter}&`,
          placeHolder: `Search`,
          maxCheckAble: 1000,
          options: { 'id': 0, 'name': 'All' }
        })
      )
    }
    this.emitFilters();
    if(changeFromTemplate) {
      this.changeDateRange();
    }
  }

  emitFilters() {
    this.selectedFilters.drillDown = this.filterForm.controls['name']?.value;
    this.selectedFilters.year = this.filterForm.controls['year']?.value;
    this.selectedFilters.region = this.filterForm.controls['region']?.value;
    this.changedDimensionMetric.emit(this.selectedFilters);
  }

  getData(passedParams, passedYear, totalLength) {
    this.startTime = new Date().getTime();
    this.apiService.getDashboardMetrics(passedParams).toPromise().then(result => {
      this.totalDataFecth += 1;
      // If a dimension has been selected, we need to refine the API response further.
      if (this.defaultParams.report_parameters.dimensions.length > 0) {
        result = this.reduceResponse(result);
      }

      let newGraphLabels = [];
      let startDate = new Date(passedYear.value, 0, 1);

      /* If this is the first graph, add labels */
      if (passedYear.name === "Last 1 Year") {
        let lastYearMonth = this.lastYear.getMonth();
        let i = 1;
        while (i <= 12) {
          let tp = add(new Date(startDate), { months: lastYearMonth + 1 });
          newGraphLabels.push(format(new Date(tp), "MMM' ''").concat(format(new Date(tp), 'yy')));
          i += 1;
          lastYearMonth += 1;
        }
        this.revenueGraphData.labels = newGraphLabels;
      }
      else if (this.revenueGraphData.series.length === 0) {
        // Get the current year and add all months.
        for (let i = 0; i < 12; i++) {
          let tp = add(new Date(startDate), { months: i });
          newGraphLabels.push(format(tp, 'MMM'));
        }

        this.revenueGraphData.labels = newGraphLabels;
      }

      let revenueGraphList = [];
      if (passedYear.name === "Last 1 Year") {
        let lastYearMonth = this.lastYear.getMonth();
        let i = 1;
        while (i <= 12) {
          let tp = format(add(new Date(startDate), { months: lastYearMonth + 1 }), 'yyyy-MM-dd');
          let currentValue = result.findIndex(x => x.monthly === tp);
          if (currentValue >= 0) {
            revenueGraphList.push(result[currentValue][this.selectedMetric.value + '__sum'])
          } else {
            revenueGraphList.push('null');
          }
          i += 1;
          lastYearMonth += 1;
        }
      } else {
        for (let i = 0; i < 12; i++) {
          let tp = format(add(new Date(startDate), { months: i }), 'yyyy-MM-dd');
          let currentValue = result.findIndex(x => x.monthly === tp);
          if (currentValue >= 0) {
            revenueGraphList.push(result[currentValue][this.selectedMetric.value + '__sum'])
          } else {
            revenueGraphList.push('null');
          }
        }
      }

      if (passedYear.name === "Last 1 Year") {
        let year = passedYear.value.toString().substr(-2);
        year = parseInt(year) + 1;
        let yearname;
        if (isSameYear(new Date(passedParams.report_parameters.date_range.start_date), new Date(passedParams.report_parameters.date_range.end_date))) {
          yearname = new Date(passedParams.report_parameters.date_range.start_date).getFullYear();
        } else {
          yearname = passedYear.value + '-' + year;
        }
        this.revenueGraphData.series = [];
        this.revenueGraphData.series.push({ "name": yearname, "actualData": revenueGraphList, "data": revenueGraphList });
      } else {
        this.revenueGraphData.series.push({ "name": passedYear.value, "actualData": revenueGraphList, "data": revenueGraphList });
      }

      // Temp array of all values to get max currency
      let temp = [];
      this.revenueGraphData.series.forEach(series => {
        series.actualData.forEach(el => {
          if (el !== 'null') {
            temp.push(el);
          }
        })
      })

      /* Chart Ticks */
      this.max_currency = Math.max.apply(null, temp);
      this.max_currency = NumberFormat.nFormatter(this.max_currency, 0, this.currencyFormat);

      // Recalculate max currency
      this.revenueGraphData.series.forEach(series => {
        series.data = series.actualData.map(el => {
          if (el !== 'null') {
            return Number(NumberFormat.nFormatter(el, 2, this.currencyFormat, this.max_currency.si))
          }
        });
      });

      // Vertical Hint
      this.revenueGraphOptions.plugins.push(
        ChartistVerticalHint({
          valueSuffix: ' ' + this.max_currency.symbol,
          seriesLabel: [],
          verticalhintOffset: {x: 0, y: 31}
        })
      )

      this.revenueGraphOptions.axisY = {
        labelInterpolationFnc: (value, index, label) => {
          let str_value = value.toString();
          if (str_value.length > 4) {
            str_value = str_value.substring(0, str_value.length - 1);
          }
          return str_value + ' ' + this.max_currency.symbol;
        }
      }

      // Check for empty 
      this.resultTotal = 0;
      this.revenueGraphData.series.forEach(series => {
        if (series.data.length === 0) {
          this.resultTotal = this.resultTotal + 1;
        }
      })

      if (this.resultTotal === this.revenueGraphData.series.length) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
      }

      if (totalLength === this.totalDataFecth) {
        this.revenueGraphData.series.sort((a, b) => b.name - a.name);
        this.resultArrived = true;
        this.initialLoad = true;
        this.retained_dimension_filters = '';
        let selecteParamas = {
          "metrics": this.selectedMetrics,
          "selectedYear": this.selectedYear,
          "date_range": this.filterForm.controls['year'] ? this.filterForm.controls['year'].value : '',
          "dimensions": this.selectedDimension,
          "dimension_filters": this.filterForm.controls['name'] ? this.filterForm.controls['name'].value : ''
        }
        this.isResultArrived.emit(selecteParamas);
        setTimeout(res => {
          this.revenueGraphData.series.forEach(series => {
            this.getChartColor(series);
          });
          this.cdr.detectChanges();
        }, 100);
      }
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });
  }

  resetDate() {
    this.lastYear = new Date();
    this.lastYear = addMonths(this.lastYear, -12);
    let ind = this.filterForm.controls['year'].value.findIndex(x => x.name === "Last 1 Year");
    if (ind > -1) {
      this.filterForm.controls['year'].value[ind].value = this.lastYear.getFullYear();
    }
    this.disableNextRangeButton = true;
    this.isRightIconHidden = true;
    this.disablePrevRangeButton = false;
    this.isLeftIconHidden = false;
  }

  getChartColor(series) {
    let chartRef = Array.from(document.getElementsByClassName('ct-series') as HTMLCollectionOf<HTMLElement>);
    for (let i = 0; i <= chartRef.length - 1; i++) {
      if (chartRef[i].getAttribute('ct:series-name') === (series.name).toString()) {
        if (!chartRef[i].classList.contains(((series.name).toString()).replace(/\s/g, '_'))) {
          chartRef[i].classList.add(((series.name).toString()).replace(/\s/g, '_'));
        }
        series['background-color'] = getComputedStyle((chartRef[i].firstChild as HTMLElement)).stroke;
        return series;
      }
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Revenue: ' + this.selectedDimension.label, this.expand, this.startTime, this.endTime);
  }
}

