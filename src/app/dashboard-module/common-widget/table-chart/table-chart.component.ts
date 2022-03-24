import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'dashboard-table-chart',
  templateUrl: './table-chart.component.html',
  styleUrls: ['./table-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TableChartComponent implements OnChanges, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() globalFilterMixpanel: any;
  @Input() expanded: boolean;
  @Input() download: number;
  newLoad = true;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  tableValue: any;
  height: number;
  offset: number;
  limit: number;
  searchSubject: Subject<string> = new Subject();
  dataSubscription: Subscription;
  downloadSubscription: Subscription;
  searchSubscription: Subscription;
  searchInput = false;
  searchValue = '';
  dimension_filters: any[];

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private apiService: ApiService, 
    private utilService: UtilsService,
    private mixpanelService: MixpanelService, 
    private cdr: ChangeDetectorRef
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    this.searchSubscription = this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
      this.tableValue = [];
      this.offset = 0;
      this.getData(true);
    });
    if (changes.expanded) {
      this.expanded = changes.expanded.currentValue;
      this.limit = this.expanded ? 30 : 15;
      this.height = ((this.expanded ? 7 : this.cardData.height) * 108) - 20 - 100;
      if (!changes.expanded.firstChange) {
        this.newLoad = true;
        this.tableValue = [];
        this.offset = 0;
        this.searchValue = '';
        this.searchInput = false;
        this.getData();
      }
    }
    if (changes.paramsChanged && this.params.report_parameters.date_range.end_date) {
      this.dimension_filters = [];
      if (this.params.report_parameters.dimension_filters.length > 0) {
        this.dimension_filters = [{
          'filters': []
        }];
        this.params.report_parameters.dimension_filters[0]['filters'].forEach((filter: any) => {
          this.dimension_filters[0]['filters'].push(filter);
        });
      }
      this.newLoad = true;
      this.tableValue = [];
      this.offset = 0;
      this.searchValue = '';
      this.searchInput = false;
      this.getData();
    }
    if (changes.download && !changes.download.firstChange) {
      this.downloadFile();
    }
  }

  getData(search = false) {
    if (this.newLoad || search) {
      this.resultArrived = false;
      this.resultsArrivedEvent.emit(false);
    }
    if (this.newLoad) {
      this.resultArrived = false;
      this.resultsArrivedEvent.emit(false);
      this.startTime = new Date().getTime();
    }
    let params = {
      report_parameters: {}
    };
    Object.assign(params.report_parameters, this.params.report_parameters);
    Object.assign(params.report_parameters, {
      'meta_in_response': true,
      'pagination': {
        'limit': this.limit,
        'offset': this.offset
      }
    });
    params.report_parameters['dimension_filters'] = [];
    if (this.dimension_filters.length > 0) {
      params.report_parameters['dimension_filters'] = [{
        'filters': []
      }];
      this.dimension_filters[0]['filters'].forEach((filter: any) => {
        params.report_parameters['dimension_filters'][0]['filters'].push(filter);
      });
    }
    if (this.searchValue && this.searchValue.trim() != '') {
      if (params.report_parameters['dimension_filters'].length == 0) {
        params.report_parameters['dimension_filters'] = [{
          'filters': []
        }];
      }
      params.report_parameters['dimension_filters'][0].filters.push({
        'field': this.cardData.dimension,
        'include': true,
        'operator_string': 'icontains',
        'value': this.searchValue
      });
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, params).subscribe(result => {
      this.tableValue = [...this.tableValue, ...result.results];
      let nullValue = this.tableValue.findIndex((el: any) => el[this.cardData.dimension] == null);
      if (nullValue > -1) {
        let emptyNull = true;
        if (!this.cardData?.chart_meta?.hideOthers) {
          this.cardData.metrics.forEach((element: any) => {
            if (this.tableValue[nullValue][element.key + '__sum']) {
              emptyNull = false;
            }
          });
        }
        if (!emptyNull) {
          this.tableValue[nullValue][this.cardData.dimension] = 'Others';
        } else {
          this.tableValue.splice(nullValue, 1);
        }
      }
      if (!result.next) {
        this.offset = -1;
      }
      if (this.tableValue.length > 0 || search) {
        this.resultsArrived(false, search);
      } else {
        this.resultsArrived(true);
      }
    }, error => {
      this.resultsArrived(true);
    });
  }

  onScroll(event: any) {
    let element = event.target;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;

    if (atBottom && this.offset > -1) {
      this.offset += this.limit;
      this.getData();
    }
  }

  resultsArrived(empty: boolean, search = false) {
    if (this.newLoad || search) {
      this.resultArrived = true;
      this.resultsArrivedEvent.emit(true);
    }
    if (this.newLoad) {
      this.newLoad = false;
      this.resultEmpty = empty;
      this.emptyEvent.emit(empty);
      this.loadedEvent.emit(true);
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    }
    this.cdr.detectChanges();
  }

  trackByFn(dimension: any, index: number, field: any) {
    return field[dimension];
  }

  downloadFile() {
    this.utilService.setToast('', 'success', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div><span class="ml-2 d-color sbh-14">The data is being downloaded &nbsp;&nbsp;</span><span class="t-14 l-color">' + this.cardData.title + '</span>' });
    let params = {
      report_parameters: {}
    };
    Object.assign(params.report_parameters, this.params.report_parameters);
    params.report_parameters['dimension_filters'] = [];
    if (this.dimension_filters.length > 0) {
      params.report_parameters['dimension_filters'] = [{
        'filters': []
      }];
      this.dimension_filters[0]['filters'].forEach((filter: any) => {
        params.report_parameters['dimension_filters'][0]['filters'].push(filter);
      });
    }
    if (this.downloadSubscription) {
      this.downloadSubscription.unsubscribe();
    }
    this.downloadSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, params).subscribe(result => {
      let tableValue = [...result];
      let nullValue = tableValue.findIndex((el: any) => el[this.cardData.dimension] == null);
      if (nullValue > -1) {
        let emptyNull = true;
        if (!this.cardData?.chart_meta?.hideOthers) {
          this.cardData.metrics.forEach((element: any) => {
            if (tableValue[nullValue][element.key + '__sum']) {
              emptyNull = false;
            }
          });
        }
        if (!emptyNull) {
          tableValue[nullValue][this.cardData.dimension] = 'Others';
        } else {
          tableValue.splice(nullValue, 1);
        }
      }
      let response = [
        [
          this.cardData.chart_meta['dimensionHeader'],
          ...this.cardData.metrics.map((el: any) => el.name)
        ],
        ...tableValue.map(item => {
          let output = [];
          output.push(item[this.cardData.dimension]);
          this.cardData.metrics.forEach((el: any) => output.push(item[el.key + '__sum']));
          return output;
        })
      ].map(e => e.join(",")).join("\n");
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += response;
      let encodedUri = encodeURI(csvContent);
      let link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', this.cardData.title + '.csv');
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      this.utilService.clearToast();
      this.utilService.setToast(this.cardData.title + ' downloaded successfully', 'success');
    });
  }

  onSearchValueChanges(event: any) {
    this.searchSubject.next(event);
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, this.expanded, this.startTime, this.endTime, this.globalFilterMixpanel);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
