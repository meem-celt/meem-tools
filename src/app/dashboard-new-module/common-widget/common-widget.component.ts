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
  @Input() config: any;
  @Input() globalFilter: any;
  @Input() globalFilterChanged: number;
  @Input() recheck: number;
  expanded = false;
  initialLoad = false;
  resultArrived = false;
  resultEmpty = false;
  formLoaded = false;
  height = 196;
  chartType: string;
  chartMetrics = [];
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
  searchValue = '';
  formName: string;
  subFilter: any;
  excludedFilters: string[] = [];
  tabs = [];
  tabIndex = 0;
  calculatedMetrics = {};

  constructor(private cdr: ChangeDetectorRef, private service: ApiService) { }

  ngOnInit(): void {
    this.height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    this.chartType = this.config.chart_type;
    let metrics = [];
    let dimensions = [];
    if (this.config.metrics) {
      this.config.metrics.forEach((element: any) => {
        metrics.push(element.key);
      });
    }
    if (this.config.dimension) {
      if (this.config.dimension.includes(',')) {
        dimensions = [...this.config.dimension.split(',')];
      } else {
        dimensions.push(this.config.dimension);
      }
    }
    if (this.config?.calculatedMetrics) {
      if (Array.isArray(this.config.calculatedMetrics)) {
        this.config.calculatedMetrics.forEach((metric: any) => {
          this.calculatedMetrics = Object.assign(this.calculatedMetrics, metric);
        });
      } else {
        this.calculatedMetrics = Object.assign(this.calculatedMetrics, this.config.calculatedMetrics);
      }
      this.params.report_parameters['calculated_metrics'] = Object.assign({}, this.calculatedMetrics);
    }
    if (this.config?.dimensionFilters) {
      this.params.report_parameters.dimension_filters = [...this.config.dimensionFilters];
    }
    this.params.report_parameters.metrics = [...metrics];
    this.params.report_parameters.dimensions = [...dimensions];
    if (this.config?.excludedFilters) {
      this.excludedFilters = this.config.excludedFilters;
    }
    this.formName = this.config?.sub_filter;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.globalFilterChanged && (!this.formName || this.formLoaded)) {
      if (this.globalFilter && (this.globalFilter.hasOwnProperty('MonthRange') || this.globalFilter.hasOwnProperty('YearRange'))) {
        this.setParams();
      }
      this.paramsChanged++;
    }
    if (changes.recheck?.currentValue && !this.initialLoad) {
      this.resultArrived = false;
      setTimeout(() => {
        this.resultArrived = true;
        this.cdr.detectChanges();
      }, 250);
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
    if (this.config?.timeKey) {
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
    if (this.config?.dimensionFilters) {
      this.params.report_parameters.dimension_filters = [...this.config.dimensionFilters];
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
          if (this.config?.replaceGlobalFilter) {
            this.config.replaceGlobalFilter.forEach((filter: any) => {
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
        if (!key.includes('compare') && this.subFilter[key] && 
          (!Array.isArray(this.subFilter[key]) || (Array.isArray(this.subFilter[key]) && this.subFilter[key].length))) {
          let filter = this.subFilter[key].hasOwnProperty('id') ? this.subFilter[key]['id'] : (this.subFilter[key].hasOwnProperty('value') ? this.subFilter[key]['value'] : this.subFilter[key]['label']);
          if (!['dimensionType', 'CustomRange'].includes(key) && (filter || Array.isArray(this.subFilter[key]))) {
            if (key == 'time') {
              let timeKey = this.config.timeKey;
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
            } else if (key == 'metric') {
              this.params.report_parameters.metrics = [filter];
              this.config = Object.assign(this.config, {
                metrics: [{ key: filter, name: this.subFilter[key]['label'] }]
              });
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

            // if (this.config?.replaceCalculatedMetrics && key == this.config.replaceCalculatedMetrics.key) {
            //   this.params.report_parameters['calculated_metrics'] = Object.assign({}, this.calculatedMetrics);
            //   Object.keys(this.params.report_parameters['calculated_metrics']).forEach(metric => {
            //     this.params.report_parameters['calculated_metrics'][metric] = this.params.report_parameters['calculated_metrics'][metric].replace('{0}', this.subFilter[key][this.config.replaceCalculatedMetrics.field]);
            //   });
            // }
          }
          let dimensionKey = key.split('__');
          let dimensionParam = {};
          dimensionParam[dimensionKey[dimensionKey.length - 1]] = this.subFilter[key];
          this.filtersMixpanel.push(dimensionParam);
        }
      });
    }
    this.params.report_parameters.dimension_filters.push(dimension_filter);
    if (this.config?.order_by) {
      Object.assign(this.params.report_parameters, {
        'order_by': [
          {
            'field_name': (this.config.order_by + '__sum'),
            'sort_order': 'descending'
          }
        ]
      });
    } else if ((!this.config?.timeKey && ['Bar', 'Line', 'Combine'].includes(this.chartType) && 
      !this.config?.dimensionAxis) || this.config?.time_dimension) {
      let time_dimension: string;
      if (this.config?.rangeBasedDimension && timeLabel.replace('Range', '') == 'Month' 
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
      this.height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    } else {
      this.height = (4 * 196) + 60;
    }
    this.expanded = !this.expanded;
    this.cdr.detectChanges();
  }

  emitFunction(name: string, event: boolean) {
    this[name] = event;
    this.cdr.detectChanges();
  }

  switchChart(chartType: string) {
    this.initialLoad = false;
    this.resultArrived = false;
    this.resultEmpty = false;
    this.chartMetrics = [];
    this.chartType = chartType;
  }
}
