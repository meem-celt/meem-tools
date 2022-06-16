import { Component, Input, Output, EventEmitter, OnChanges, OnInit, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'dashboard-table-chart',
  templateUrl: './table-chart.component.html',
  styleUrls: ['./table-chart.component.scss']
})
export class TableChartComponent implements OnChanges, OnInit, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  @Input() expanded: boolean;
  @Input() download: number;
  @Input() searchValue: string;
  newLoad = true;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  tableValue: any;
  height: number;
  dataSubscription: Subscription;
  dimension_filters: any[];
  datatableConfig: any;
  columns: any[];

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
    if (changes.expanded) {
      this.expanded = changes.expanded.currentValue;
      this.height = ((this.expanded ? 7 : this.cardData.height) * 108) - 20 - 100 - (this.cardData?.chart_meta?.message ? 50 : 0);
    }
    if (changes.paramsChanged && this.params.report_parameters) {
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
      this.getData();
    }
    if (changes.download && !changes.download.firstChange) {
      this.downloadFile();
    }
    if (changes.searchValue && !changes.searchValue.firstChange && changes.searchValue.previousValue != changes.searchValue.currentValue && !changes.expanded) {
      this.searchValue = changes.searchValue.currentValue;
      this.tableValue = [];
      this.getData(true);
    }
  }

  ngOnInit(): void {
    this.apiService.getDataTableConfigurations(this.cardData.chart_meta.datatable).subscribe(result => {
      this.datatableConfig = result.results[0];
      this.columns = this.datatableConfig.columns;
      this.cdr.detectChanges();
    });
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
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, params).subscribe(result => {
      this.tableValue = [...this.tableValue, ...result];
      let dimension = this.cardData.dimension.replaceAll('.', '__');
      dimension = dimension.includes(',') ? dimension.split(',')[0] : dimension;
      let nullValue = this.tableValue.findIndex((el: any) => el[dimension] == null);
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
          this.tableValue[nullValue][dimension] = 'Others';
        } else {
          this.tableValue.splice(nullValue, 1);
        }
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
    let response = [
      [
        this.cardData.chart_meta['dimensionHeader'],
        ...this.cardData.metrics.map((el: any) => el.key)
      ],
      ...this.tableValue.map(item => {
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
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, this.expanded, this.startTime, this.endTime, this.filtersMixpanel);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
