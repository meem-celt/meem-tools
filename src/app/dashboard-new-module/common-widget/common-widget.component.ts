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
  data: any[];
  params: any[];
  // Params from config (Its a list so multiple views / templates can be queried)
  // [
  //   {
  //     'view': '', (or) 'report_template': { 'template_name': '' },
  //     'report_parameters': {
  //       'dimensions': [],
  //       'metrics': [],
  //       'dimension_filters': [],
  //       'calculated_metrics': []
  //     }
  //   }
  // ];
  filtersMixpanel = [];
  searchValue = '';
  formName: string;
  subFilter: any;
  excludedFilters: string[] = [];
  tabs = [];
  tabIndex = 0;

  constructor(private cdr: ChangeDetectorRef, private service: ApiService) { }

  ngOnInit(): void {
    this.height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    this.chartType = this.config.chart_type;
    if (this.config?.excludedFilters) {
      this.excludedFilters = this.config.excludedFilters;
    }
    this.formName = this.config?.sub_filter;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.globalFilter && (!this.formName || this.formLoaded)) {
      if (this.globalFilter && (this.globalFilter.hasOwnProperty('MonthRange') || this.globalFilter.hasOwnProperty('YearRange'))) {
        this.setParams();
      }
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
  }

  setParams() {
    this.params = [...this.config.params];
    this.filtersMixpanel = [];
    let timeLabel = this.globalFilter.hasOwnProperty('MonthRange') ? 'MonthRange' : (this.globalFilter.hasOwnProperty('YearRange') ? 'YearRange' : 'DayRange');
    if (!this.config?.timeKey) {
      this.filtersMixpanel.push({ 'Time': timeLabel });
      let rangeParam = {};
      rangeParam[timeLabel] = this.globalFilter[timeLabel];
      this.filtersMixpanel.push(rangeParam);
    }
    let dimensionFilters = [];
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
          dimensionFilters.push({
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
        let exists = dimensionFilters.findIndex(filter => filter.field == key);
        if (exists > -1) {
          dimensionFilters.splice(exists, 1);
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
                dimensionFilters.push({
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
              this.params.forEach((param: any) => {
                param.report_parameters.dimensions = [...dimensions];
              });
            } else if (key == 'metric') {
              this.params.forEach((param: any) => {
                param.report_parameters.metrics = [filter];
              });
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
              dimensionFilters.push({
                'field': key,
                'include': true,
                'operator_string': 'in',
                'value': values
              });
            } else {
              dimensionFilters.push({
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
    this.params.forEach((param: any) => {
      if (this.config?.timeKey) {
        param.report_parameters['date_range'] = {
          start_date: format(addYears(startOfToday(), -3), 'yyyy-MM-dd'),
          end_date: format(startOfToday(), 'yyyy-MM-dd')
        };
      } else {
        param.report_parameters['date_range'] = {
          start_date: this.globalFilter[timeLabel].split(',')[0],
          end_date: this.globalFilter[timeLabel].split(',')[1]
        };
      }
      if (param.report_parameters.dimension_filters?.length) {
        dimensionFilters = [...dimensionFilters, ...param.report_parameters.dimension_filters[0]['filters']];
      }
      param.report_parameters.dimension_filters = [{
        filters: [...dimensionFilters]
      }];
      if (this.config?.order_by) {
        Object.assign(param.report_parameters, {
          'order_by': [
            {
              'field_name': this.config.order_by,
              'sort_order': 'descending'
            }
          ]
        });
      } else if ((!this.config?.timeKey && ['Bar', 'Line', 'Combine'].includes(this.chartType) && 
        !this.config?.dimensionAxis) || this.config?.time_dimension) {
        let time_dimension: string;
        if (this.config?.rangeBasedDimension && timeLabel.replace('Range', '') == 'Month' 
          && differenceInMonths(new Date(param.report_parameters.date_range.end_date), new Date(param.report_parameters.date_range.start_date)) == 0) {
          time_dimension = 'day';
        } else {
          time_dimension = (timeLabel.replace('Range', '') == 'Month' ? 'monthly' : timeLabel.replace('Range', '').toLowerCase());
        }
        Object.assign(param.report_parameters, {
          'time_dimension': time_dimension,
          'order_by': [
            {
              'field_name': time_dimension
            }
          ]
        });
      } else {
        if (param.report_parameters['time_dimension']) {
          delete param.report_parameters['time_dimension'];
        }
        if (param.report_parameters['order_by']) {
          delete param.report_parameters['order_by'];
        }
      }
    });
    this.service.postBaseURL('core/report/', { reports: [...this.params] });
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
