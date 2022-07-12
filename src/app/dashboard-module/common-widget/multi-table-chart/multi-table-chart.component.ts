import { Component, Input, Output, EventEmitter, OnChanges, OnInit, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'dashboard-multi-table-chart',
  templateUrl: './multi-table-chart.component.html',
  styleUrls: ['./multi-table-chart.component.scss']
})
export class MultiTableChartComponent implements OnChanges, OnInit, OnDestroy {
  @Output() downloadable = new EventEmitter<any>();
  @Output() searchable = new EventEmitter<any>();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() outputTabs = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  @Input() expanded: boolean;
  @Input() download: number;
  @Input() searchValue: string;
  @Input() tabIndex: number;
  @Input() recheck: number;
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
  calculatedValues = [];
  currencyFormat: string;
  decimalsFormat: number;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private apiService: ApiService, 
    private mixpanelService: MixpanelService, 
    private cdr: ChangeDetectorRef,
    private preference: PrefrencesService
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
    if (changes.tabIndex?.currentValue !== undefined) {
      this.setCurrentTab(changes.tabIndex.currentValue);
    }
  }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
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
      this.activeSubTab = {};
      this.getDatatableConfig();
    }
  }

  setCurrentSubTab(subTabIndex: number) {
    this.activeSubTabIndex = subTabIndex;
    this.activeSubTab = this.subTabs[subTabIndex];
    this.resultArrived = false;
    this.cdr.detectChanges();
    this.getDatatableConfig();
  }

  getDatatableConfig() {
    this.apiService.getDataTableConfig(this.activeSubTab?.dataConfig || this.activeTab?.dataConfig).subscribe(result => {
      this.datatableConfig = result;
      this.tableValue = [];
      this.getData();
    });
  }

  getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.tableValue = [];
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
    this.addFilter(params, 'activeTab', 'dimension_filter');
    this.addFilter(params, 'activeSubTab', 'dimension_filter');
    this.addFilter(params, 'activeSubTab', 'initial_dimension_filter');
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
        this.calculatedValues = [];
        if (this.activeTab.meta?.calculatedValues) {
          this.activeTab.meta.calculatedValues.forEach((calculation: any) => {
            let calculatedValue = {
              name: calculation.name,
              value: 0,
              format: calculation?.format
            }
            if (calculation.type == 'sum') {
              calculatedValue['value'] = this.tableValue.map((row: any) => row[calculation.key]).reduce((a: number, b: number) => a + b, 0);
              this.calculatedValues.push(calculatedValue);
            } else if (calculation.type == 'average') {
              calculatedValue['value'] = this.tableValue.length ? Number((this.tableValue.map((row: any) => row[calculation.key]).reduce((a: number, b: number) => a + b, 0) / this.tableValue.length).toFixed(2)) : 0;
              this.calculatedValues.push(calculatedValue);
            } else if (calculation.type == 'api') {
              let apiParams = {
                report_parameters: {}
              };
              Object.assign(apiParams.report_parameters, params.report_parameters);
              apiParams.report_parameters['dimensions'] = [];
              this.apiService.postBaseURL(this.cardData.dataURL.data.url, apiParams).subscribe(result => {
                calculatedValue['value'] = result?.[0]?.[calculation.key] ? result[0][calculation.key] : 0;
                this.calculatedValues.push(calculatedValue);
                this.cdr.detectChanges();
              })
            } else if (calculation.type == 'preference') {
              this.preference.getPreferences().subscribe(result => {
                calculatedValue['value'] = result.filter(el => el['name'] == calculation.key)[0]['value'];
                this.calculatedValues.push(calculatedValue);
                this.cdr.detectChanges();
              });
            }
          });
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
    this.resultEmpty = empty;
    this.downloadable.emit(this.datatableConfig.meta?.downloadFields && !empty);
    this.searchable.emit(this.datatableConfig.meta?.searchFields && !empty);
    this.loadedEvent.emit(true);
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
    this.cdr.detectChanges();
  }

  addFilter(params: any, tabType: string, filterType: string) {
    if (this[tabType]?.meta?.[filterType]) {
      if (!this?.[filterType + 's']?.length) {
        params.report_parameters[filterType + 's'] = [{
          'filters': []
        }];
      }
      params.report_parameters[filterType + 's'][0]['filters'].push(this[tabType].meta[filterType]);
    }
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
