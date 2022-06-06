import { Component, Output, EventEmitter, ChangeDetectorRef, Input, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { ChartType, ChartEvent } from 'ng-chartist';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { IBarChartOptions } from 'chartist';
import * as Chartist from 'chartist';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { MultiSelectCheckboxDropdownSmallField } from 'src/app/shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import { MultiSelectCheckboxDropdownSmallField as MultiSelectCheckboxDropdownSmallFieldSharedModule } from '../../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import * as ChartistTooltip from '../../../../assets/js/chartist-plugin-tooltip';
import { topHalfLoadingAnimation } from '../../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../../_utility/NumberFormat';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';
import { addMonths, isSameYear } from 'date-fns';
import { MixpanelService } from '../../../_services/mixpanel.service';
import { DashboardUtilService } from '../../../_services/dashboard-util.service';

@Component({
  selector: 'app-revenue-bar-daily',
  templateUrl: './revenue-bar-daily.component.html',
  styleUrls: ['./revenue-bar-daily.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RevenueBarDailyComponent {

  type: ChartType = 'Bar';
  initialLoad: boolean = false;
  resultArrived: boolean = false;

  uiElement__name = 'revenue-daily-bar-chart';

  @Input() selectedMetrics;
  @Input() graphHeight;
  @Input() overallParams;
  @Input() selectedTime;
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
  monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

  /* Dimension Filter Options */
  dimensionFilterOptions = [];
  dimensionsLoaded = false;

  selectedMetric = this.dropdownMetrics[2];
  currentMonth = new Date().getMonth();
  currentYear = new Date().getFullYear();
  selectedYear = "Last 1 Year";
  selectedMonth = this.monthNames[this.currentMonth] + ' ' + this.currentYear;
  currencyFormat: string;
  lastYear = new Date();
  /* Filter Form */
  dateRangeBarOpen = false;
  drilldownOpen = false;
  regionOpen = false;
  filterForm: FormGroup;
  filterField: BaseInputField<any>[];
  selectedTimeFilter;

  selectedDimension;
  selectedDimensionCopy;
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
  resultTotal: number = 0;
  maxCurrency: any;
  currentMax: number = 0;
  resultEmpty: boolean = false;
  yAxisDiff;
  defaultParams = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'dimensions': ['advertiser'],
      'dimension_filters': [],
      'metrics': [this.selectedMetric.value],
      'order_by': [
        {
          'field_name': this.selectedMetric.value + '__sum',
          'sort_order': "descending"
        }
      ],
      'pagination': {
        'limit': 6,
        'offset': 0
      }
    }
  }

  revenueGraphData = { series: [], labels: [] };
  revenueGraphOptions: IBarChartOptions = {
    height: '268px',
    width: '100%',
    low: 0,
    seriesBarDistance: 30,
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
      class: 'db-tooltip',
      anchorToPoint: true,
      appendToBody: true,
      tooltipFnc: (meta, y, index) => {
        if (y) {
          document.querySelector<HTMLElement>('.db-tooltip').style.visibility = 'visible';
          document.querySelector<HTMLElement>('.db-tooltip').style.width = '84px';
          document.querySelector<HTMLElement>('.db-tooltip').style.height = '67px';
          document.querySelector<HTMLElement>('.db-tooltip').style.padding = '16px';
          return y + ' ' + this.maxCurrency.symbol + '<br><span class="db-tooltip-text-class">REVENUE</span>';
        } else {
          document.querySelector<HTMLElement>('.db-tooltip').style.visibility = 'hidden';
          document.querySelector<HTMLElement>('.db-tooltip').style.width = '0';
          document.querySelector<HTMLElement>('.db-tooltip').style.height = '0';
          document.querySelector<HTMLElement>('.db-tooltip').style.padding = '0';
        }
      }
    }),
    ChartistHTMLLabels()]
  };

  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      /* Set lower line to solid dash */
      let lower_line = Array.from(document.querySelectorAll('.revenue-bar-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      let lower_line_next = Array.from(document.querySelectorAll('.revenue-bar-chart .ct-grid.ct-vertical') as NodeListOf<any>)[1];
      if (lower_line && lower_line_next) {
        this.yAxisDiff = Number(lower_line.getAttribute("y2")) - Number(lower_line_next.getAttribute("y1"));
        if (this.yAxisDiff) {
          let yLabelRef = Array.from(document.querySelectorAll('.revenue-bar-label'));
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
  tooltip: HTMLElement;
  retained_dimension_filters;
  disabled = false;
  startDateRange;
  endDateRange;
  rightOffsetLimitReached = false;
  leftOffsetLimitReached = false;
  isRightIconHidden = false;
  isLeftIconHidden = false;
  selectedDimensionsArr = [];
  isAllDimensionsChecksSelected = false;
  allDimensionsCount = 0;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, 
    private fieldCS: FieldControlService, 
    private cdr: ChangeDetectorRef, 
    private preference: PrefrencesService,
    private mixpanelService: MixpanelService,
    private dashboardUtil: DashboardUtilService
    ) {
    this.lastYear = addMonths(this.lastYear, -12);
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallField({
        key: 'year-bar',
        label: 'YEAR',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name':  "Last 1 Year", 'value': this.lastYear.getFullYear() },
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'dimension-bar',
        label: 'DIMENSION',
        url: '',
        placeHolder: '',
        maxCheckAble: 1
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'month-bar',
        label: 'MONTH',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: {},
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'region-bar',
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
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });

    // Get Dimension Filter Options
    let params = 'label,value,filter_value,plural_form,url_field';
    this.apiService.getDropdownOptions(params, 'uiElement__name='+this.uiElement__name).subscribe(result => {
      this.dimensionFilterOptions = result;
      if (!this.selectedDimension) {
        this.selectedDimension = this.dimensionFilterOptions[0];
      } else {
        this.selectedDimension = this.changeToFirstObjectIfSelectedDimensionNotExist(this.selectedDimension);
      }

      if(!this.filterForm.controls['year-bar']?.value?.length) {
        this.filterForm.controls['year-bar'].setValue([{ 'id': 0, 'name': "Last 1 Year", 'value': this.lastYear.getFullYear() }]);
      }

      if(!this.filterForm.controls['month-bar']?.value?.length) {
        this.filterForm.controls['month-bar'].setValue([{ 'id': 1, 'name': this.monthNames[this.currentMonth] + ' ' + this.currentYear, 'value': {month: (this.currentMonth+1).toString(), year: this.currentYear.toString()}}]);
      }
      
      this.changeDimension(this.selectedDimension);
      this.dimensionsLoaded = true;
    });
  }

  changeToFirstObjectIfSelectedDimensionNotExist(selectedDimension) {
    if (this.dimensionFilterOptions.length > 0 && this.dimensionFilterOptions.findIndex(el => el.label === selectedDimension.label) === -1) {
      return this.dimensionFilterOptions[0];
    } else {
      return selectedDimension;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.selectedMetrics && changes.selectedMetrics.currentValue !== undefined && this.dimensionsLoaded) {
      this.defaultParams.report_parameters.metrics = [changes.selectedMetrics.currentValue.value];
      this.defaultParams.report_parameters.order_by[0]['field_name'] = changes.selectedMetrics.currentValue.value+ '__sum';

      // retain selected filters
      if (changes.overallParams && changes.overallParams.currentValue !== undefined) {
        this.filterField[0]['toggle'] = true;
        this.filterForm.controls['year-bar'].setValue(changes.overallParams.currentValue.date_range);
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

    if (changes.selectedDimensionMetric && changes.selectedDimensionMetric.currentValue && !changes.selectedDimensionMetric.previousValue) {
      this.resetFilters(true);

      if(changes.selectedMetrics && changes.selectedMetrics.currentValue !== undefined) {
        this.defaultParams.report_parameters.metrics = [changes.selectedMetrics.currentValue.value];
        this.selectedMetric = changes.selectedMetrics.currentValue;
      }
      
      if(changes.selectedDimensionMetric.currentValue['region']?.length) {
        this.filterForm.controls['region-bar'].setValue(changes.selectedDimensionMetric.currentValue['region']);
      }
      
      if(changes.selectedDimensionMetric.currentValue['year']?.length) {
        this.filterForm.controls['year-bar'].setValue(changes.selectedDimensionMetric.currentValue['year']);
      }

      if(changes.selectedDimensionMetric.currentValue['month']?.length) {
        this.filterForm.controls['month-bar'].setValue(changes.selectedDimensionMetric.currentValue['month']);
      }

      this.selectedDimension = this.changeToFirstObjectIfSelectedDimensionNotExist(changes.selectedDimensionMetric.currentValue['dimension']);
      this.updateFilterField(this.selectedDimension);
      if(this.filterForm.controls['region-bar'].value?.length) {
        this.changeSalesRegion();
      }

      if(changes.selectedDimensionMetric.currentValue['drillDown']?.length) {
        this.filterForm.controls['name-bar'].setValue(changes.selectedDimensionMetric.currentValue['drillDown']);
      }
    }
  }

  // Reset All Filters
  resetFilters(callOnToggle = false) {
    this.selectedMetric = this.dropdownMetrics[2];
    this.selectedDimension = this.dimensionFilterOptions[0]
    this.defaultParams.report_parameters.dimension_filters = [];
    this.defaultParams.report_parameters.metrics = [this.selectedMetric.value];
    this.defaultParams.report_parameters.order_by[0]['field_name'] = this.selectedMetric.value + '__sum';
    this.defaultParams.report_parameters.pagination.offset = 0;
    this.selectedYear = "Last 1 Year";
    this.selectedMonth = this.monthNames[this.currentMonth] + ' ' + this.currentYear;
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallField({
        key: 'year-bar',
        label: 'YEAR',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name':  "Last 1 Year", 'value': this.lastYear.getFullYear() },
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'dimension-bar',
        label: 'DIMENSION',
        url: '',
        placeHolder: '',
        maxCheckAble: 1
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'month-bar',
        label: 'MONTH',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: {},
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'region-bar',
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
    this.filterForm.controls['year-bar'].setValue([{ 'id': 0, 'name':  "Last 1 Year", 'value': this.lastYear.getFullYear() }]);
    this.filterForm.controls['month-bar'].setValue([{ 'id': 1, 'name': this.monthNames[this.currentMonth] + ' ' + this.currentYear, 'value': {month: (this.currentMonth+1).toString(), year: this.currentYear.toString()}}]);
    this.filterForm.controls['region-bar'].setValue([{ 'id': 0, 'name': 'All Regions'}]);
    this.selectedDrilldown = 'All';
    this.selectedRegion = "All Regions";
    if(!callOnToggle) {
      this.changeDimension(this.selectedDimension);
      this.optionChanged.emit(this.selectedMetric);
    }
  }


  actionPerformed(dir) {
    if (dir === 'l' && this.defaultParams.report_parameters.pagination.offset > 0) {
      if(!this.leftOffsetLimitReached) {
        this.rightOffsetLimitReached = false;
        this.defaultParams.report_parameters.pagination.offset -= 6;
        this.changeDateRange();
      };
    } else if (dir === 'r') {
      if(!this.rightOffsetLimitReached) {
        this.defaultParams.report_parameters.pagination.offset += 6;
        this.changeDateRange();
      }
    }
  }

  modifyParamsForOtherYears(params, labels) {
    let newDimensionFilters = [];
    let newParams = JSON.parse(JSON.stringify(params));
    labels.forEach(val => {
      let filter = {
        'field': this.selectedDimension.filter_value,
        'value': val,
        'operator_string': '=',
        'include': true
      }
      newDimensionFilters.push(filter);
    })

    newParams.report_parameters.dimension_filters = [
      {
        'filters': newDimensionFilters,
        'operator_string': 'or'
      }
    ]
    return newParams;
  }

  async changeDateRange(fromTemplate = false) {
    if(fromTemplate) {
      this.defaultParams.report_parameters.pagination.offset = 0;
    }
    this.dateRangeBarOpen = false;
    this.resultArrived = false;
    this.disabled = true;
    // Clear out all series data. 
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];
    this.selectedDimensionsArr = [];
    this.currentMax = 0;
    this.rightOffsetLimitReached = false;
    this.leftOffsetLimitReached = false;
    this.isRightIconHidden = false;
    this.isLeftIconHidden = false;
    this.allDimensionsCount = 0;
    if (!this.filterForm.controls['year-bar'].value && !this.filterForm.controls['month-bar'].value) {
      return
    }

    if(this.selectedTime == "Month") {
      if (this.filterForm.controls['month-bar']?.value?.length > 1) {
        this.selectedMonth = this.filterForm.controls['month-bar']?.value?.length + ' months';
      } else {
        this.selectedMonth = this.filterForm.controls['month-bar']?.value[0]?.name;
      }
  
      let selectedMonths = this.filterForm.controls['month-bar']?.value;
      this.resultTotal = 0;
  
      // Make defaultParams for each of the months and call the API.
      for (let i = 0; i < selectedMonths.length; i++) {
        let params = JSON.parse(JSON.stringify(this.defaultParams));
  
        const endDate = new Date(selectedMonths[i].value.year, selectedMonths[i].value.month, 0).getDate();
        params.report_parameters.date_range.start_date = selectedMonths[i]?.value?.year + '-' + selectedMonths[i]?.value?.month + '-01';
        params.report_parameters.date_range.end_date = selectedMonths[i]?.value?.year + '-' + selectedMonths[i]?.value?.month + '-' + endDate

        await this.getData(params, selectedMonths[i] , i);
      }
    } else {
      if (this.filterForm.controls['year-bar'].value && this.filterForm.controls['year-bar'].value.length > 1) {
        this.selectedYear = this.filterForm.controls['year-bar'].value.length + ' years';
      } else {
        this.selectedYear = this.filterForm.controls['year-bar'].value[0]?.name;
      }
  
      let selectedYears = this.filterForm.controls['year-bar'].value;
      this.resultTotal = 0;
  
      // Make defaultParams for each of the years and call the API.
      for (let i = 0; i < selectedYears.length; i++) {
        let params = JSON.parse(JSON.stringify(this.defaultParams));
  
        /* Check if the year is prior to current year */
        if (selectedYears[i].name === "Last 1 Year") {
          const timeRange = this.dashboardUtil.getTimeRangeForLast1Year()
          params.report_parameters.date_range.start_date = timeRange.start_date;
          params.report_parameters.date_range.end_date = timeRange.end_date;
        }
        else {
          params.report_parameters.date_range.start_date = selectedYears[i].value + '-01-01';
          params.report_parameters.date_range.end_date = selectedYears[i].value + '-12-31';
        }
        if (this.revenueGraphData.labels.length > 0 && i !== 0) {
          params = this.modifyParamsForOtherYears(params, this.revenueGraphData.labels);
        }
        await this.getData(params, selectedYears[i] , i);
      }
    }
  }

  updateFilterField(newFilter, changeFromTemplate=false) {
    if (newFilter.url_field) {
      newFilter = newFilter.url_field;
    } else {
      newFilter = newFilter.value;
    }

    let currentYearValue = this.filterForm.controls['year-bar'].value;
    let currentMonthValue = this.filterForm.controls['month-bar'].value;
    let currentRegionValue = this.filterForm.controls['region-bar'].value;
    let currentNameValue = this.filterForm.controls['name-bar']?.value? this.filterForm.controls['name-bar']?.value : [{ 'id': 0, 'name': 'All' }];

    this.filterField.push(
      new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'name-bar',
        label: 'name',
        url: `core/${newFilter}/?fields=id,name&__isnull=false&`,
        placeHolder: `Search`,
        maxCheckAble: 1000,
        options: { 'id': 0, 'name': 'All' }
      })
    )

    let salesRegionFilter = '';
    if(this.filterForm.controls['region-bar'].value?.length && this.filterForm.controls['region-bar'].value?.id != 0) {
      salesRegionFilter = '&salesRegion__in=';

      this.filterForm.controls['region-bar'].value.forEach(val => {
        if(val.id) {
          salesRegionFilter += val.id + ','
        }
      })
      salesRegionFilter = salesRegionFilter.slice(0, -1)
    }

    let nameBarIndex = this.filterField.findIndex(res => res.key == "name-bar");
    if(nameBarIndex > -1) {
      this.filterField.splice(nameBarIndex, 1);
      this.filterField[nameBarIndex] = new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'name-bar',
        label: 'name',
        url: `core/${newFilter}/?fields=id,name&__isnull=false${salesRegionFilter}&`,
        placeHolder: `Search`,
        maxCheckAble: 1000,
        options: { 'id': 0, 'name': 'All' }
      })
    }
    
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['name-bar'].reset();
    this.filterForm.controls['year-bar'].setValue(currentYearValue);
    this.filterForm.controls['month-bar'].setValue(currentMonthValue);
    this.filterForm.controls['region-bar'].setValue(currentRegionValue);
    this.filterForm.controls['name-bar'].setValue(currentNameValue);
    if(changeFromTemplate) {
      this.filterForm.controls['region-bar'].setValue([{ 'id': 0, 'name': 'All Regions'}]);
      this.filterForm.controls['name-bar'].setValue([{ 'id': 0, 'name': 'All' }]);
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

    if (this.selectedDimension.value !== '') {
      this.defaultParams.report_parameters.dimensions = [this.selectedDimension.filter_value];
    } else {
      this.defaultParams.report_parameters.dimensions = [];
    }
    this.defaultParams.report_parameters.pagination.offset = 0;

    // Reset the filter fields.
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallField({
        key: 'year-bar',
        label: 'YEAR',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name':  "Last 1 Year", 'value': this.lastYear.getFullYear() },
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'dimension-bar',
        label: 'DIMENSION',
        url: '',
        placeHolder: '',
        maxCheckAble: 1
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'month-bar',
        label: 'MONTH',
        url: '',
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: {},
        metaData: { 'isProgrammatic': true }
      }),
      new MultiSelectCheckboxDropdownSmallField({
        key: 'region-bar',
        label: 'REGION',
        url: `core/salesRegion/?fields=id,name&__isnull=false&`,
        placeHolder: 'Search',
        maxCheckAble: 3,
        options: { 'id': 0, 'name': 'All Regions' },
        metaData: { 'isProgrammatic': true },
        toggle: true
      }),
    ];

    if (this.selectedDimension.value !== '') {
      this.updateFilterField(this.selectedDimension, changeFromTemplate);
      this.changeDrilldownOptions();
    } else {
      this.changeDateRange();
      this.emitFilters();
    }
  }

  changeDrilldownOptions() {
    this.drilldownOpen = false;
    let dimensionFilters = [];
    this.defaultParams.report_parameters.pagination.offset = 0;

    // Add null filter
    let nullFilter = {
      'field': this.selectedDimension.value,
      'value': null,
      'operator_string': '=',
      'include': false
    };

    if (this.filterForm.controls['name-bar'].value.length > 1) {
      this.selectedDrilldown = this.filterForm.controls['name-bar'].value.length + ' ' + this.selectedDimension.plural_form;
    } else {
      this.selectedDrilldown = this.filterForm.controls['name-bar'].value[0]?.name;
      if (this.selectedDrilldown?.length > 15) {
        this.selectedDrilldown = this.selectedDrilldown.substring(0, 10).concat('...', this.selectedDrilldown.substring(this.selectedDrilldown.length - 3, this.selectedDrilldown.length))
      }
    }

    if (this.selectedDrilldown !== 'All') {
      this.filterForm.controls['name-bar'].value.forEach(val => {
        let filter = {
          'field': this.selectedDimension.value + '__id',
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
        this.filterForm.controls['region-bar'].value.forEach(val => {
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

  emitFilters() {
    this.selectedFilters.drillDown = this.filterForm.controls['name-bar']?.value;
    this.selectedFilters.year = this.filterForm.controls['year-bar']?.value;
    this.selectedFilters.month = this.filterForm.controls['month-bar']?.value;
    this.selectedFilters.region = this.filterForm.controls['region-bar']?.value;
    this.changedDimensionMetric.emit(this.selectedFilters);
  }

  changeSalesRegion(changeFromTemplate = false) {
    if(!changeFromTemplate) {
      if(!this.filterForm.controls['region-bar'].value || this.filterForm.controls['region-bar'].value.length == 0){
        this.filterForm.controls['region-bar'].setValue([{ 'id': 0, 'name': 'All Regions'}]);
      }
    }

    this.filterForm.controls['name-bar'].setValue([{ 'id': 0, 'name': 'All' }]);
    this.selectedDrilldown = 'All'
    let dimensionFilters = [];
    this.regionOpen = false;
    this.defaultParams.report_parameters.pagination.offset = 0;

    if (this.filterForm.controls['region-bar'].value.length > 1) {
      this.selectedRegion = this.filterForm.controls['region-bar'].value.length + ' ' + 'salesregions';
    } else {
      this.selectedRegion = this.filterForm.controls['region-bar'].value[0].name;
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
      this.filterForm.controls['region-bar'].value.forEach(val => {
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
    if(this.filterForm.controls['region-bar'].value?.length && this.filterForm.controls['region-bar'].value?.id != 0) {
      salesRegionFilter = '&salesRegion__in=';

      this.filterForm.controls['region-bar'].value.forEach(val => {
        if(val.id) {
          salesRegionFilter += val.id + ','
        }
      })
      salesRegionFilter = salesRegionFilter.slice(0, -1)
    }

    let nameBarIndex = this.filterField.findIndex(res => res.key == "name-bar");

    if(nameBarIndex > -1) {
      this.filterField.splice(nameBarIndex, 1);
      this.filterField[nameBarIndex] = new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'name-bar',
        label: 'name',
        url: `core/salesPerson/?fields=id,name&__isnull=false${salesRegionFilter}&`,
        placeHolder: `Search`,
        maxCheckAble: 1000,
        options: { 'id': 0, 'name': 'All' }
      })
    } else {
      this.filterField.push(
        new MultiSelectCheckboxDropdownSmallFieldSharedModule({
          key: 'name-bar',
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

  async getData(params, passedYear , index) {
    this.startTime = new Date().getTime();
    if(index === 0) {
      if (this.filterForm.controls['name-bar'].value[0]['id'] !== 0) {
        this.filterForm.controls['name-bar'].value.forEach(element => {
          this.selectedDimensionsArr.push(element.name);
        });
      } else {
        this.isAllDimensionsChecksSelected = true;
        this.apiService.getTypeHeadSearch(this.filterField[4].url.split('?')[0] + 'count/?' + this.filterField[4].url.split('?')[1]).subscribe((result) => {
          if (result) {
            this.allDimensionsCount = result;
          }
        });
      }
    }
    await this.apiService.getDashboardMetrics(params).toPromise().then(result => {
      /* If this is the first graph, add labels */
      let newGraphLabels = [];
      let revenueGraphList = [];
      /* Logic to show empties */
      if (this.filterForm.controls['name-bar'].value[0]['id'] !== 0) {
        this.revenueGraphData.labels = this.selectedDimensionsArr.filter((el, index) => {
          if (index >= this.defaultParams.report_parameters.pagination.offset && index <= (this.defaultParams.report_parameters.pagination.limit + this.defaultParams.report_parameters.pagination.offset) - 1) {
            return el;
          }
        });
        this.allDimensionsCount = this.selectedDimensionsArr.length;
      }

      if (this.revenueGraphData.labels.length === 0) {
        /* Check if labels are there */
        if (newGraphLabels.length > 0) {
          revenueGraphList = new Array[newGraphLabels.length].fill(0);
          this.revenueGraphData.labels.forEach(label => {
            let index = result.findIndex(x => x[this.selectedMetric.value + '__sum']);
            if (index > -1) {
              revenueGraphList[index] = result[index][this.selectedMetric.value + '__sum'];
            } else {
              revenueGraphList[index] = 'null';
            }
          })
        } else {
          revenueGraphList = result.map(x => x[this.selectedMetric.value + '__sum']);
          newGraphLabels = result.map(x => x[this.selectedDimension.filter_value]);
          this.revenueGraphData.labels = newGraphLabels;
        }
      } else {
        revenueGraphList = new Array(this.revenueGraphData.labels.length).fill(0);
        result.forEach(x => {
          let index = this.revenueGraphData.labels.findIndex(y => y === x[this.selectedDimension.filter_value]);
          if (index > -1) {
            revenueGraphList[index] = x[this.selectedMetric.value + '__sum'];
          } else {
            revenueGraphList[index] = 'null';
          }
        })
      }

      /* Chart Ticks */
      let max_now = Math.max.apply(null, revenueGraphList);

      if (max_now >= this.currentMax) {
        this.currentMax = max_now;
      }
      this.maxCurrency = NumberFormat.nFormatter(this.currentMax, 0, this.currencyFormat);

      if (passedYear.name === "Last 1 Year") {
        let year = passedYear.value.toString().substr(-2);
        year = parseInt(year) + 1;
        let yearname;
        if(isSameYear(new Date(params.report_parameters.date_range.start_date), new Date(params.report_parameters.date_range.end_date))) {
          yearname = new Date(params.report_parameters.date_range.start_date).getFullYear();
        } else {
          yearname = passedYear.value + '-' + year;
        }
        this.revenueGraphData.series = [];
        this.revenueGraphData.series.push({ "name": yearname, "actualData": revenueGraphList});
      } else {
        if(this.selectedTime == 'Month') {
          let dataAlreadyExist = false;
          for(let data of this.revenueGraphData.series) {
            if(data.name.month == passedYear.value.month && data.name.year == passedYear.value.year) {
              dataAlreadyExist = true;
              return;
            }
          }
          if(!dataAlreadyExist) {
            this.revenueGraphData.series.push({ "name": passedYear.value, "actualData": revenueGraphList});
          }
        } else {
          this.revenueGraphData.series.push({ "name": passedYear.value, "actualData": revenueGraphList});
        }
      }

      let valueLengthMatches = false;
      if(this.selectedTime == 'Year') {
        if (this.revenueGraphData.series.length === this.filterForm.controls['year-bar'].value.length) {
          valueLengthMatches = true;
        }
      } else {
        if (this.revenueGraphData.series.length === this.filterForm.controls['month-bar'].value.length) {
          valueLengthMatches = true;
        }
      }
      if (valueLengthMatches) {
        this.revenueGraphData.series.forEach(item => {
          item["data"] = item["actualData"].map(el => { return Number(NumberFormat.nFormatter(el, 2, this.currencyFormat, this.maxCurrency.si)) });
        });

      // Sorting Bar graph data in Descending Order
        if(this.revenueGraphData.series.length === 1){
          let labels = this.revenueGraphData.labels;
          let data = this.revenueGraphData.series[0].data;
          let arr = [], r = {};
          for (let i = 0; i < labels.length; i++) {
            r[labels[i]] = data[i];
          }
          arr.push(r);
          arr = this.sortProperties(arr[0]);
          labels = [];
          data = [];
          arr.forEach(item=>{
            labels.push(item[0]);
            data.push(item[1]);
          })
          this.revenueGraphData.labels = labels;
          this.revenueGraphData.series[0].data = data;
        }
        this.revenueGraphData.series.sort((a, b) => b.name - a.name);
        // Sorting Bar graph data in Descending Order
        this.revenueGraphOptions.axisY = {
          labelInterpolationFnc: (value) => {
            let str_value = value.toString();
            if (str_value.length > 4) {
              str_value = str_value.substring(0, str_value.length - 1);
            }
            return `<span class ="revenue-bar-label ct-label ct-vertical ct-start">${str_value} ${this.maxCurrency.symbol}</span>`;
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
        let selectedParams = {
          "metrics": this.selectedMetrics,
          "selectedYear": this.selectedYear,
          "selectedMonth": this.selectedMonth,
          "date_range": this.selectedTime == 'Year'? this.filterForm.controls['year-bar'] && this.filterForm.controls['year-bar'].value : this.filterForm.controls['month-bar'] && this.filterForm.controls['month-bar'].value,
          "dimensions": this.selectedDimension,
          "dimension_filters": this.filterForm.controls['name-bar'] ? this.filterForm.controls['name-bar'].value : '',
        }

        this.rightOffsetLimitReached = false;
        this.leftOffsetLimitReached = false;
        this.isRightIconHidden = false;
        this.isLeftIconHidden = false;
        if (this.defaultParams.report_parameters.pagination.offset === 0) {
          this.leftOffsetLimitReached = true;
          this.isLeftIconHidden = true;
        }
        if(this.revenueGraphData.labels.length < 6 ) {
          this.rightOffsetLimitReached = true;
          this.isRightIconHidden = true;
        }

        this.retained_dimension_filters = '';
        this.resultArrived = true;
        this.initialLoad = true;
        this.isResultArrived.emit(selectedParams);
      }
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
      this.cdr.detectChanges();
    });
  }

  sortProperties(obj)
  {
    // convert object into array
    var sortable=[];
    for(var key in obj)
      if(obj.hasOwnProperty(key))
        sortable.push([key, obj[key]]); // each item is an array in format [key, value]
    
    // sort items by value
    sortable.sort(function(a, b)
    {
      return b[1]-a[1]; // compare numbers
    });
    return sortable; // array in format [ [ key1, val1 ], [ key2, val2 ], ... ]
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Revenue: ' + this.selectedDimension.label, this.expand, this.startTime, this.endTime);
  }
}
