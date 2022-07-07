import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { addDays, addYears, differenceInMonths, format, startOfToday, startOfTomorrow } from 'date-fns/esm';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'dashboard-common-widget',
  templateUrl: './common-widget.component.html',
  styleUrls: ['./common-widget.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CommonWidgetComponent implements OnInit, OnChanges {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() cardData: any;
  @Input() globalFilter: any;
  @Input() globalFilterChanged: number;
  expanded = false;
  initialLoad = false;
  resultArrived = false;
  resultEmpty = false;
  formLoaded = false;
  height = 196;
  chartType: string;
  colors = [];
  chartMetrics = [];
  legend: string;
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'dimensions': [],
      'metrics': [],
      'dimension_filters': []
    }
  };
  paramsChanged = 0;
  filtersMixpanel = [];
  download = 0;
  searchSubject: Subject<string> = new Subject();
  searchSubscription: Subscription;
  searchInput = false;
  searchValue = '';
  formName: string;
  formBottom: boolean;
  subFilter: any;
  excludedFilters: string[] = [];
  chartSwitch: any[];
  downloadable = false;
  tabs = [];
  tabIndex: number;
  calculatedMetrics = {};

  constructor(private cdr: ChangeDetectorRef, private service: ApiService) { }

  ngOnInit(): void {
    this.searchSubscription = this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
    });
    this.height = (this.cardData.height * 108) - 20;
    this.setInitialValues();
    this.formName = this.cardData?.sub_filter_form;
    this.formBottom = this.cardData.chart_meta?.formBottom;
  }

  setInitialValues() {
    if (this.cardData.chart_meta?.chartSwitch) {
      this.chartSwitch = this.cardData.chart_meta.chartSwitch;
    }
    this.chartType = this.cardData.chart_type_name;
    if (this.cardData.colors) {
      this.colors = [...this.cardData.colors];
    }
    if (this.chartType == 'Custom') {
      this.initialLoad = true;
      this.resultArrived = true;
    }
    if (['Bar', 'Line', 'Combine'].includes(this.chartType)) {
      this.legend = this.cardData.card_type_name == 'A2H' ? 'top' : 'bottom';
    }
    let metrics = [];
    let dimensions = [];
    if (this.cardData.metrics) {
      this.cardData.metrics.forEach((element: any) => {
        metrics.push(element.key);
      });
    }
    if (this.cardData.dimension) {
      if (this.cardData.dimension.includes(',')) {
        dimensions = [...this.cardData.dimension.split(',')];
      } else {
        dimensions.push(this.cardData.dimension);
      }
    }
    if (this.cardData.chart_meta?.calculatedMetrics) {
      if (Array.isArray(this.cardData.chart_meta.calculatedMetrics)) {
        this.cardData.chart_meta.calculatedMetrics.forEach((metric: any) => {
          this.calculatedMetrics = Object.assign(this.calculatedMetrics, metric);
        });
      } else {
        this.calculatedMetrics = Object.assign(this.calculatedMetrics, this.cardData.chart_meta.calculatedMetrics);
      }
      this.params.report_parameters['calculated_metrics'] = Object.assign({}, this.calculatedMetrics);
    }
    if (this.cardData.chart_meta?.dimensionFilters) {
      this.params.report_parameters.dimension_filters = [...this.cardData.chart_meta.dimensionFilters];
    }
    this.params.report_parameters.metrics = [...metrics];
    this.params.report_parameters.dimensions = [...dimensions];
    if (this.cardData.chart_meta && this.cardData.chart_meta.order_by) {
      Object.assign(this.params.report_parameters, {
        'order_by': [
          {
            'field_name': this.cardData.chart_meta.order_by + '__sum',
            'sort_order': 'descending'
          }
        ]
      });
    } else if (['Bar', 'Line', 'Combine'].includes(this.chartType) && (!this.cardData.chart_meta || !this.cardData.chart_meta['dimensionAxis'])) {
      Object.assign(this.params.report_parameters, {
        'time_dimension': 'monthly',
        'order_by': [
          {
            'field_name': 'month'
          }
        ]
      });
    } else {
      if (this.params.report_parameters['time_dimension']) {
        delete this.params.report_parameters['time_dimension'];
      }
      if (this.params.report_parameters['order_by']) {
        delete this.params.report_parameters['order_by'];
      }
    }
    if (this.cardData.chart_meta?.excludedFilters) {
      this.excludedFilters = this.cardData.chart_meta.excludedFilters;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.globalFilterChanged && (!this.formName || this.formLoaded)) {
      if (this.globalFilter && (this.globalFilter.hasOwnProperty('MonthRange') || this.globalFilter.hasOwnProperty('YearRange'))) {
        this.setParams();
      }
      this.paramsChanged++;
    }
  }

  applyFilter(event: any) {
    this.formLoaded = true;
    this.subFilter = event;
    this.setParams();
    this.paramsChanged++;
  }

  setParams() {
    this.filtersMixpanel = [];
    let timeLabel = this.globalFilter.hasOwnProperty('MonthRange') ? 'MonthRange' : (this.globalFilter.hasOwnProperty('YearRange') ? 'YearRange' : 'DayRange');
    if (this.cardData.chart_meta?.timeKey) {
      this.params.report_parameters.date_range.start_date = format(addYears(startOfToday(), -3), 'yyyy-MM-dd');
      this.params.report_parameters.date_range.end_date = format(startOfToday(), 'yyyy-MM-dd');
    } else {
      this.params.report_parameters.date_range.start_date = this.globalFilter[timeLabel].split(',')[0];
      this.params.report_parameters.date_range.end_date = this.globalFilter[timeLabel].split(',')[1];
      this.filtersMixpanel.push({ 'Time': timeLabel });
      let rangeParam = {};
      rangeParam[timeLabel] = this.globalFilter[timeLabel];
      this.filtersMixpanel.push(rangeParam);
    }
    this.params.report_parameters.dimension_filters = [];
    if (this.cardData.chart_meta?.dimensionFilters) {
      this.params.report_parameters.dimension_filters = [...this.cardData.chart_meta.dimensionFilters];
    }
    let dimension_filter = {
      'filters': []
    };
    Object.keys(this.globalFilter).forEach(key => {
      if (key != 'time' && key != (timeLabel)) {
        if (!this.excludedFilters.includes(key) && this.globalFilter[key]?.length) {
          let dimensionParamValue = '';
          let values = [];
          this.globalFilter[key].forEach((value: any) => {
            if (!isNaN(value.id)) {
              values.push(value.id);
              dimensionParamValue += value.name + ',';
            }
          });
          if (this.cardData.chart_meta?.replaceGlobalFilter) {
            this.cardData.chart_meta.replaceGlobalFilter.forEach((filter: any) => {
              if (filter.key == key) {
                key = filter.replaceKey;
              }
            });
          }
          dimension_filter.filters.push({
            'field': key,
            'include': true,
            'operator_string': 'in',
            'value': values
          });
          dimensionParamValue = dimensionParamValue.slice(0, -1);
          let dimensionKey = key.split('__');
          let dimensionParam = {};
          dimensionParam[dimensionKey[dimensionKey.length - 1]] = dimensionParamValue;
          this.filtersMixpanel.push(dimensionParam);
        }
      }
    });
    if (this.subFilter) {
      Object.keys(this.subFilter).forEach(key => {
        let exists = dimension_filter.filters.findIndex(filter => filter.field == key);
        if (exists > -1) {
          dimension_filter.filters.splice(exists, 1);
        }
        if (this.subFilter[key] && (!Array.isArray(this.subFilter[key]) || (Array.isArray(this.subFilter[key]) && this.subFilter[key].length))) {
          let filter = this.subFilter[key].hasOwnProperty('id') ? this.subFilter[key]['id'] : (this.subFilter[key].hasOwnProperty('value') ? this.subFilter[key]['value'] : this.subFilter[key]['label']);
          if (!['dimensionType', 'CustomRange'].includes(key) && (filter || Array.isArray(this.subFilter[key]))) {
            if (key == 'time') {
              let timeKey = this.cardData.chart_meta.timeKey;
              let value = '';
              switch(filter) {
                case 'Tomorrow':
                  value = format(startOfTomorrow(), 'yyyy-MM-dd');
                  value += ',' + value;
                  break;
                case 'Today':
                  value = format(startOfToday(), 'yyyy-MM-dd');
                  value += ',' + value;
                  break;
                case 'Next 7 days':
                  value = format(startOfToday(), 'yyyy-MM-dd');
                  value += ',' + format(addDays(new Date(), 6), 'yyyy-MM-dd');
                  break;
                case 'Custom':
                  value = this.subFilter['CustomRange'];
                  break;
              }
              if (value?.length) {
                dimension_filter.filters.push({
                  'field': timeKey + '__range',
                  'include': true,
                  'operator_string': '=',
                  'value': value.split(',')
                });
              }
            } else if (key == 'dimension') {
              let value = filter;
              let dimensions = [];
              if (value.includes(',')) {
                dimensions = [...value.split(',')];
              } else {
                dimensions.push(value);
              }
              this.params.report_parameters.dimensions = [...dimensions];
            } else if (Array.isArray(this.subFilter[key])) {
              let values = [];
              this.subFilter[key].forEach((value: any) => {
                if (!isNaN(value.id)) {
                  values.push(value.id);
                }
              });
              dimension_filter.filters.push({
                'field': key,
                'include': true,
                'operator_string': 'in',
                'value': values
              });
            } else {
              dimension_filter.filters.push({
                'field': filter == 'null' ? (key + '__isnull') : key,
                'include': true,
                'operator_string': '=',
                'value': filter == 'null' ? true : filter
              });
            }

            console.log(this.cardData?.chart_meta?.replaceCalculatedMetrics, key);
            if (this.cardData?.chart_meta?.replaceCalculatedMetrics && key == this.cardData.chart_meta.replaceCalculatedMetrics.key) {
              this.params.report_parameters['calculated_metrics'] = Object.assign({}, this.calculatedMetrics);
              console.log(Object.assign({}, this.params.report_parameters['calculated_metrics']));
              Object.keys(this.params.report_parameters['calculated_metrics']).forEach(metric => {
                console.log(this.params.report_parameters['calculated_metrics'][metric], this.subFilter[key][this.cardData.chart_meta.replaceCalculatedMetrics.field]);
                this.params.report_parameters['calculated_metrics'][metric] = this.params.report_parameters['calculated_metrics'][metric].replace('{0}', this.subFilter[key][this.cardData.chart_meta.replaceCalculatedMetrics.field]);
              });
            }
          }
          let dimensionKey = key.split('__');
          let dimensionParam = {};
          dimensionParam[dimensionKey[dimensionKey.length - 1]] = this.subFilter[key];
          this.filtersMixpanel.push(dimensionParam);
        }
      });
    }
    this.params.report_parameters.dimension_filters.push(dimension_filter);
    if (this.cardData.chart_meta?.order_by) {
      Object.assign(this.params.report_parameters, {
        'order_by': [
          {
            'field_name': (this.cardData.chart_meta.order_by + '__sum'),
            'sort_order': 'descending'
          }
        ]
      });
    } else if (!this.cardData.chart_meta?.timeKey && ['Bar', 'Line', 'Combine'].includes(this.chartType) && (!this.cardData.chart_meta || !this.cardData.chart_meta['dimensionAxis'])) {
      let time_dimension: string;
      if (this.cardData.chart_meta?.rangeBasedDimension && timeLabel.replace('Range', '') == 'Month' 
        && differenceInMonths(new Date(this.params.report_parameters.date_range.end_date), new Date(this.params.report_parameters.date_range.start_date)) == 0) {
        time_dimension = 'day';
      } else {
        time_dimension = (timeLabel.replace('Range', '') == 'Month' ? 'monthly' : timeLabel.replace('Range', '').toLowerCase());
      }
      Object.assign(this.params.report_parameters, {
        'time_dimension': time_dimension,
        'order_by': [
          {
            'field_name': time_dimension
          }
        ]
      });
    } else {
      if (this.params.report_parameters['time_dimension']) {
        delete this.params.report_parameters['time_dimension'];
      }
      if (this.params.report_parameters['order_by']) {
        delete this.params.report_parameters['order_by'];
      }
    }
  }

  expand() {
    this.expandEmit.emit(true);
    if (this.expanded) {
      this.height = (this.cardData.height * 108) - 20;
    } else {
      this.height = (7 * 108) - 20;
    }
    this.expanded = !this.expanded;
    this.cdr.detectChanges();
  }

  emitFunction(name: string, event: boolean) {
    this[name] = event;
    this.cdr.detectChanges();
  }

  onSearchValueChanges(event: any) {
    this.searchSubject.next(event);
  }

  switchChart(chartName: string) {
    this.initialLoad = false;
    this.resultArrived = false;
    this.resultEmpty = false;
    this.formLoaded = false;
    this.calculatedMetrics = {};
    this.service.getBaseURL('cosmetix/card/?name=' + chartName).subscribe(result => {
      if (result?.results?.length) {
        let cardData = result.results[0];
        cardData['height'] = this.cardData.height;
        cardData['width'] = this.cardData.width;
        cardData['card_type_name'] = this.cardData.card_type_name;
        this.cardData = cardData;
        this.setInitialValues();
        this.setParams();
        this.cdr.detectChanges();
      }
    });
  }
}
