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
  data: any;
  params: any[];
  timeDimension: string;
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
  searchValue = '';
  formName: string;
  subFilter: any;
  tabs = [];
  tabIndex = 0;
  dataSubscription: Subscription;

  constructor(private cdr: ChangeDetectorRef, private service: ApiService) { }

  ngOnInit(): void {
    this.height = (this.config.height * 196) + ((this.config.height - 1) * 20);
    this.chartType = this.config.chart_type;
    this.formName = this.config?.sub_filter;
    let cardType: string;
    if (this.config.height == 2 && this.config.width == 2) {
      cardType == 'A1';
    } else if (this.config.height == 1 && this.config.width == 2) {
      cardType == 'A1H';
    } else if (this.config.height == 2 && this.config.width == 1) {
      cardType == 'A1V';
    } else {
      cardType == 'A3';
    }
    this.config['carg_type_name'] = cardType;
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
    this.params.forEach((param: any) => {
      if (!param.report_parameters) {
        param.report_parameters = {};
      }
    });
    let timeLabel = this.globalFilter.hasOwnProperty('MonthRange') ? 'MonthRange' : (this.globalFilter.hasOwnProperty('YearRange') ? 'YearRange' : 'DayRange');
    let dimensionFilters = [];
    Object.keys(this.globalFilter).forEach(key => {
      if (key != 'time' && key != (timeLabel)) {
        if (this.globalFilter[key]?.length) {
          let values = [];
          this.globalFilter[key].forEach((value: any) => {
            if (!isNaN(value.id)) {
              values.push(value.id);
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
                this.params.forEach((param: any) => {
                  param.report_parameters['date_range'] = {
                    start_date: value.split(',')[0],
                    end_date: value.split(',')[1]
                  };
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
        }
      });
    }
    this.params.forEach((param: any) => {
      if (!this.subFilter?.time) {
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
      } else if ((!this.subFilter?.time && ['Bar', 'Line', 'Combine'].includes(this.chartType) && 
        !this.config?.dimensionAxis) || this.config?.time_dimension) {
        if (this.config?.rangeBasedDimension && timeLabel.replace('Range', '') == 'Month' 
          && differenceInMonths(new Date(param.report_parameters.date_range.end_date), new Date(param.report_parameters.date_range.start_date)) == 0) {
          this.timeDimension = 'day';
        } else {
          this.timeDimension = (timeLabel.replace('Range', '') == 'Month' ? 'monthly' : timeLabel.replace('Range', '').toLowerCase());
        }
        Object.assign(param.report_parameters, {
          'time_dimension': this.timeDimension,
          'order_by': [
            {
              'field_name': this.timeDimension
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
    this.getData();
  }

  getData() {
    this.resultArrived = false;
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.service.postBaseURL('core/report/', { reports: [...this.params] }).subscribe({ next: result => {
      this.data = Array.isArray(result) ? [...result] : result;
      if ((!this.data && this.data !== 0) || (Array.isArray(this.data) && !this.data.length)) {
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
    }, error: error => {
      this.resultsArrived(true);
    }});
  }

  resultsArrived(empty: boolean) {
    this.resultArrived = true;
    this.resultEmpty = empty;
    this.initialLoad = true;
    this.cdr.detectChanges();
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

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
