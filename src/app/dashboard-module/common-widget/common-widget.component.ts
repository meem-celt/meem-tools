import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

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

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.searchSubscription = this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
    });
    this.height = (this.cardData.height * 108) - 20;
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
      this.params.report_parameters['calculated_metrics'] = this.cardData.chart_meta.calculatedMetrics;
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
    this.formName = this.cardData?.sub_filter;
    this.formBottom = this.cardData.chart_meta?.formBottom;
    if (this.cardData.chart_meta?.excludedFilters) {
      this.excludedFilters = this.cardData.chart_meta.excludedFilters;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.globalFilterChanged && !(changes.globalFilterChanged.firstChange && this.formName)) {
      if (this.globalFilter && this.globalFilter.hasOwnProperty('monthRange') || this.globalFilter.hasOwnProperty('yearRange')) {
        this.setParams();
      }
      this.paramsChanged++;
    }
  }

  applyFilter(event: any) {
    this.subFilter = event;
    this.setParams();
  }

  setParams() {
    this.filtersMixpanel = [];
    if (this.cardData.chart_meta?.timeKey) {
      this.params.report_parameters.date_range.start_date = this.globalFilter[this.globalFilter['time']['label'] + 'Range'].split(',')[0];
      this.params.report_parameters.date_range.end_date = this.globalFilter[this.globalFilter['time']['label'] + 'Range'].split(',')[1];
      this.filtersMixpanel.push({ 'Time': this.globalFilter['time']['label'] });
      let rangeParam = {};
      rangeParam[this.globalFilter['time']['label'] + 'Range'] = this.globalFilter[this.globalFilter['time']['label'] + 'Range'];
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
      if (key != 'time' && key != (this.globalFilter['time']['label'] + 'Range')) {
        if (!this.excludedFilters.includes(key) && this.globalFilter[key].length > 0) {
          let dimensionParamValue = '';
          let values = [];
          this.globalFilter[key].forEach((value: any) => {
            values.push(value.id);
            dimensionParamValue += value.name + ',';
          });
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
        if (key == 'time') {
          let timeKey = this.cardData.chart_meta.timeKey;
          let value = '';
          switch(this.subFilter[key]) {
            case 'Upcoming':

              break;
            case 'Tomorrow':

              break;
            case 'Today':

              break;
            case 'Last Week':

              break;
          }
          dimension_filter.filters.push({
            'field': timeKey,
            'include': true,
            'operator_string': 'gte',
            'value': value.split(',')[0]
          });
          dimension_filter.filters.push({
            'field': timeKey,
            'include': true,
            'operator_string': 'lte',
            'value': value.split(',')[1]
          });
        } else {
          dimension_filter.filters.push({
            'field': key,
            'include': true,
            'operator_string': '=',
            'value': this.subFilter[key]
          });
        }
        let dimensionKey = key.split('__');
        let dimensionParam = {};
        dimensionParam[dimensionKey[dimensionKey.length - 1]] = this.subFilter[key];
        this.filtersMixpanel.push(dimensionParam);
      });
    }
    this.params.report_parameters.dimension_filters.push(dimension_filter);
    if (this.cardData.chart_meta && this.cardData.chart_meta.order_by) {
      Object.assign(this.params.report_parameters, {
        'order_by': [
          {
            'field_name': (this.cardData.chart_meta.order_by + '__sum'),
            'sort_order': 'descending'
          }
        ]
      });
    } else if (!this.cardData.chart_meta?.timeKey && ['Bar', 'Line', 'Combine'].includes(this.chartType) && (!this.cardData.chart_meta || !this.cardData.chart_meta['dimensionAxis'])) {
      Object.assign(this.params.report_parameters, {
        'time_dimension': ((this.globalFilter['time']['label']) == 'Month' ? 'monthly' : 'year'),
        'order_by': [
          {
            'field_name': ((this.globalFilter['time']['label']) == 'Month' ? 'monthly' : 'year')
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
    this.searchValue = '';
    this.searchInput = false;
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
}
