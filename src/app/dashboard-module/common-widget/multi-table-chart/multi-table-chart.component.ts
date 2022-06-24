import { Component, Input, Output, EventEmitter, OnChanges, OnInit, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { environment } from 'src/environments/environment';
import { format } from 'date-fns/esm';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Utility } from 'src/app/_helper/utils';
import { StringDecoder } from 'string_decoder';

@Component({
  selector: 'dashboard-multi-table-chart',
  templateUrl: './multi-table-chart.component.html',
  styleUrls: ['./multi-table-chart.component.scss']
})
export class MultiTableChartComponent implements OnChanges, OnInit, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Output() outputTabs = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  @Input() expanded: boolean;
  @Input() download: number;
  @Input() searchValue: string;
  @Input() tabIndex: number;
  resultArrived = false;
  resultEmpty = false;
  tableValue: any;
  dataSubscription: Subscription;
  dimension_filters = [];
  datatableConfig: any;
  tabs = [];
  activeTab: any;
  subTabs = [];
  activeSubTab: any;
  activeSubTabIndex: number;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private apiService: ApiService, 
    private mixpanelService: MixpanelService, 
    private cdr: ChangeDetectorRef
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.paramsChanged && this.params.report_parameters) {
      this.tableValue = [];
      this.dimension_filters = [];
      if (this.params.report_parameters.dimension_filters.length > 0) {
        this.dimension_filters = [{
          'filters': []
        }];
        this.params.report_parameters.dimension_filters[0]['filters'].forEach((filter: any) => {
          this.dimension_filters[0]['filters'].push(filter);
        });
      }
      if (!changes.paramsChanged.firstChange) {
        this.getData();
      }
    }
    if (changes.tabIndex?.currentValue) {
      this.setCurrentTab(changes.tabIndex.currentValue);
    }
  }

  ngOnInit(): void {
    this.apiService.getTabConfiguration(this.cardData.chart_meta.tabs).subscribe(result => {
      if (Array.isArray(result) && result.length) {
        this.tabs = result[0].tab;
        this.outputTabs.emit(this.tabs);
        this.setCurrentTab(0);
      }
    });
  }

  setCurrentTab(tabIndex: number) {
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.activeTab = this.tabs[tabIndex];
    this.params.report_parameters.dimensions = [...this.activeTab.meta.dimensions];
    this.getSubTabs();
  }

  getSubTabs() {
    this.subTabs = [];
    this.activeSubTabIndex = 0;
    if (this.activeTab.controlType == 'subTab') {
      this.apiService.getTabConfiguration(this.activeTab.meta.tabs).subscribe(result => {
        if (Array.isArray(result) && result.length) {
          this.subTabs = result[0].tab;
          this.setCurrentSubTab(0);
        }
      });
    } else {
      this.activeSubTab = Object.assign({}, this.activeTab);
      this.getDatatableConfig();
    }
  }

  setCurrentSubTab(subTabIndex: number) {
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.activeSubTabIndex = subTabIndex;
    this.activeSubTab = this.subTabs[subTabIndex];
    this.cdr.detectChanges();
    this.getDatatableConfig();
  }

  getDatatableConfig() {
    this.apiService.getDataTableConfig(this.activeSubTab.dataConfig).subscribe(result => {
      this.datatableConfig = result;
      this.tableValue = [];
      this.getData();
    });
  }

  getData() {
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.startTime = new Date().getTime();
    let params = {
      report_parameters: {}
    };
    Object.assign(params.report_parameters, this.params.report_parameters);
    this.params.report_parameters['dimension_filters'] = [];
    if (this.dimension_filters.length > 0) {
      this.params.report_parameters['dimension_filters'] = [{
        'filters': []
      }];
      this.dimension_filters[0]['filters'].forEach((filter: any) => {
        this.params.report_parameters['dimension_filters'][0]['filters'].push(filter);
      });
    }
    if (this.activeTab.meta?.dimension_filter) {
      if (!this.dimension_filters.length) {
        this.params.report_parameters['dimension_filters'] = [{
          'filters': []
        }];
      }
      this.params.report_parameters['dimension_filters'][0]['filters'].push(this.activeTab.meta.dimension_filter);
    }
    if (this.activeSubTab.meta?.initial_dimension_filter) {
      this.params.report_parameters['initial_dimension_filters'] = [{
        'filters': []
      }];
      this.params.report_parameters['initial_dimension_filters'][0]['filters'].push(this.activeSubTab.meta.initial_dimension_filter);
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, params).subscribe(result => {
      this.tableValue = [...result];
      let dimension = this.params.report_parameters.dimensions[0];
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
      if (this.tableValue.length) {
        if (this.activeTab.meta?.useDimensions) {
          let tableValue = [];
          this.activeTab.meta.useDimensions.forEach((useDimension: any) => {
            let value = this.tableValue.find((row: any) => row[dimension] == useDimension.key);
            if (value) {
              if (useDimension?.name) {
                value[dimension] = useDimension.name;
              }
              tableValue.push(value);
            } else {
              let data = Object.assign({}, this.tableValue[0]);
              Object.keys(data).forEach(key => {
                if (key == dimension) {
                  data[key] = useDimension?.name ? useDimension.name : useDimension.key;
                } else {
                  data[key] = 0;
                }
              });
              tableValue.push(data);
            }
          });
          this.tableValue = [...tableValue];
        }
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
    }, error => {
      this.resultsArrived(true);
    });
  }

  resultsArrived(empty: boolean) {
    this.resultArrived = true;
    this.resultsArrivedEvent.emit(true);
    this.resultEmpty = empty;
    this.emptyEvent.emit(empty);
    this.loadedEvent.emit(true);
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
    this.cdr.detectChanges();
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
