import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { DatatableUrlReform } from '../../_utility/DatatableUrlReform';
import { bottomHalfLoadingAnimation } from '../_shared-utility/dataLoadingAnimations';
import { DtExtraFilterUtils } from '../datatable/_utils/dtExtrafilter';
import { UtilsService } from 'src/app/_services/utils.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { MixpanelService } from '../../_services/mixpanel.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class TabsComponent implements AfterViewInit, OnChanges {
  @Input() id;
  @Input() public pageName;
  @Input() public displayData: any;
  @Input() public leadType: any;
  @Input() public datatableFilterParams;
  @Input() public preset;
  @Input() public minHeight;
  @Input() public limit;
  @Input() darkBackground = true;
  @Input() public targetingType;
  @Input() public adServer;
  @Input() public externalData;
  @Input() entityTabType: string;
  @Input() downloadUrl: string;
  @Input() externalTabConfig:any;
  @Input() externalParams: any;
  @Input() isTabInSidePane: Boolean;
  @Input() public loopValue = [];
  @Input() public filters: any;
  @Input() public isSimulationTargeting: Boolean = false;
  @Input() public simulationData;
  @Input() public currentTabOnLoad;
  @Input() public filterKeys;

  @Output() public expandTable = new EventEmitter<Boolean>();
  @Output() public displayDataChange = new EventEmitter<any>();
  @Output() public isSummaryPaneHidden = new EventEmitter<Boolean>();
  @Output() public outputData = new EventEmitter<any>();
  @Output() public changeActiveTab = new EventEmitter<any>();
  @Output() public reloadComponent = new EventEmitter<any>();
  @Output() public searchText = new EventEmitter<any>();
  @Output() public filterParams = new EventEmitter<any>();

  isReset = false;
  isUpdate = false;
  isAction = true;
  data: any;
  active: string;
  activeControlType: string;
  activeConfig: string;
  customConfig = null;
  isShowAble = false;
  rowCount = {};
  minDigit: number = 2;
  urlId: String;
  userId: number;
  teamId: number;
  loaded = false;
  externalDatatableFilterParams;

  /* Document URLs */
  roDocUrl = '';
  dealGridUrl = '';
  supportingDocsUrl = '';

  documentsGenericMeta;
  documentReloadSubscription;
  tabReloadSubscription;
  reloadSubscription;
  reloadTabCountSubscription;

  /* For Dynamic Tab */
  dynamicTabData = [];
  isDynamicTabExpanded: boolean = false;
  selectedTabOption: any;
  isTargetingButtonDisabled = false;
  formGroup;
  result: any;
  showMax: number = 5;
  initialLoaded: boolean;
  initialTabLoaded: boolean = false;
  entityTabload = false;
  // Entity Tab
  entityTabData: any;
  isEntityTabExpanded = false;
  showEntityTab = false;
  entityTabSubscription;
  currentTab: any;
  loadFromSubscription: string;
  
  constructor(private service: ApiService,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService) {
      this.documentReloadSubscription = this.dataShare.getDocumentsTab().subscribe(result => {
        if (result) {
          this.loaded = false;
          this.getTabCount();
          setTimeout(() => {
            this.loaded = true;
          }, 1500);
        }
      });
      this.reloadTabCountSubscription = this.dataShare.getToggleReloadTabCount().subscribe(result => {
        if (result) {
          this.getTabCount();
        }
      });

      this.tabReloadSubscription = this.dataShare.getTabReload().subscribe(result => {
        if (result) {
          if (result['fromQuery']) {
            this.loadFromSubscription = result['dtTabName'];
          } else {
            this.loadTabFromSubscription(result);
          }
        }
      });

      this.reloadSubscription = this.dataShare.getReloadTargeting().subscribe(result => {
        if(result) {
         this.isAction = true;
        }
      });
      this.entityTabSubscription = this.dataShare.getEntityTab().subscribe(tab => {
        if (tab) {
          this.removeEntityTab();
          this.showEntityTab = true;
          this.entityTabData = tab;
          this.appendEntityTab();
          this.loadTab(tab);
        }
      });
      this.dataShare.getToggleWidgets().subscribe(result => {
        if (result) {
          this.removeEntityTab();
        }
      });
      
      router.events.pipe(
        filter(event => event instanceof NavigationEnd)  
      ).subscribe((event: NavigationEnd) => {
        this.currentTab = undefined;
        this.dataShare.setEntityTab(this.currentTab);
      });
  }

  ngAfterViewInit() {
    this.urlId = this.route.snapshot.paramMap.get("id");
  }

  ngAfterViewChecked() {
    if (this.initialLoaded) {
      this.getTabContainerWidth();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageName && changes.pageName.currentValue !== undefined) {
      this.getData(changes.pageName.currentValue);
      this.pageConfig.getButtonConfig('targetingDatatable').toPromise().then(result => {
        if (result && result[0] && result[0]['meta'] && result[0]['meta']['checkIfCreateOrEditDisabled'] && result[0]['meta']['checkIfCreateOrEditDisabled']['routerList']
        && result[0]['meta']['checkIfCreateOrEditDisabled']['routerList'].filter(el => this.router.url.includes(el.routeUrl)).length > 0) {
          let url = result[0]['meta']['checkIfCreateOrEditDisabled']['routerList'].filter(el => this.router.url.includes(el.routeUrl))[0]['routeUrl'];
          this.utilService.disableCreateorEditButton(result[0], url).then(disableResult => {
            if (disableResult['isDisabled']) {
              this.isTargetingButtonDisabled = true;
            } else {
              this.isTargetingButtonDisabled = false;
            }
          });
        } else {
          this.isTargetingButtonDisabled = false;
        }
      });
    }

    if(changes.hasOwnProperty('externalTabConfig') && changes.externalTabConfig.currentValue!== undefined) {
      this.rowCount = {};
      this.dynamicTabData = [];
      this.datatableFilterParams = Object.assign({},this.filters);
      this.result = changes.externalTabConfig.currentValue;
      this.getTabContainerWidth();
    }

    if(changes.hasOwnProperty('filters')) {
      this.datatableFilterParams = Object.assign({},this.filters);
      this.getTabContainerWidth();
    }

    if (changes.loopValue && changes.loopValue.currentValue !== undefined) {
      this.loopValue = changes.loopValue.currentValue;
      this.getData(this.pageName);
    }
    if (changes.datatableFilterParams && changes.datatableFilterParams.currentValue !== undefined) {
      this.loaded = false;
      this.externalDatatableFilterParams = changes.datatableFilterParams.currentValue;
      this.getTabCount();
    }

  }

  loadTabFromSubscription(result) {
    if (this.data && this.loaded) {
      this.loaded = false;
      let tab = this.data.find(item => item.displayName ? item.displayName === result : item.name === result);
      if (tab) {
        this.loadTab(tab);
      }
      setTimeout(() => {
        this.loaded = true;
      }, 100);
    } else {
      setTimeout(() => {
        this.loadTabFromSubscription(result);
      }, 100);
    }
  }

  getUserId() {
    return this.service.getUserProfileDetails().toPromise().then(result => {
      return result.id;
    });
  }

  getTeamId() {
    return this.service.getUserTeamDetails(this.userId).toPromise().then(result => {
      return (result.results[0].length > 0 && result.results[0]['team']) ? result.results[0]['team'] : '';
    });
  }

  loadTab(activeTab, dynamicTab = false) {
    this.currentTab = activeTab;
    this.active = activeTab.name;
    this.activeControlType = activeTab.controlType;
    this.formGroup = activeTab.formGroup;
    this.changeActiveTab.emit(activeTab);
    switch (activeTab.controlType) {
      case 'datatable':
        if (activeTab['metaFilters'] && activeTab['metaFilters']['type'].includes('programmatic')) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = {
            ...this.customConfig,
            url: activeTab.countEndPoint,
            name: activeTab.name
          }
        } else if (activeTab['metaFilters'] && activeTab['metaFilters']['type'].includes('tickets-lead')) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = {
            ...this.customConfig,
            url: activeTab.countEndPoint,
            name: activeTab.name
          }
        } else if (activeTab['metaFilters'] && activeTab['metaFilters']['appendUserId']) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = {
            ...this.customConfig,
            url: activeTab.countEndPoint + this.userId,
            name: activeTab.name
          }
        } else if (activeTab && activeTab['meta'] && activeTab['meta']['chartParams']) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = null;
          if (this.simulationData && activeTab['meta']['chartParams']) {
            let passedParams = activeTab['meta']['chartParams'];
            const params = passedParams['params'] ? passedParams['params'] : {};
            this.service.getBaseURL(passedParams['url'] + this.urlId + '&' + this.service.toQueryParams(params)).subscribe(res => {
              if (res && res.results && res.results[0]) {
                this.externalData = this.utilService.setSimulationDataBydate(res.results[0], this.simulationData);
              }
            }, err => {
              this.externalData = [];
            });
          }
        } else {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = null;
        }
        this.roDocUrl = '';
        break;
      case 'datatableDocuments':
        if (activeTab['metaFilters']) {
          this.roDocUrl = activeTab['metaFilters']['roDocUrl'];
          this.dealGridUrl = activeTab['metaFilters']['dealGridUrl'];
          this.supportingDocsUrl = activeTab['metaFilters']['supportingDocsUrl'];
        }
        break;
      case 'datatableDocumentsGeneric':
        if (activeTab['meta']) {
          this.documentsGenericMeta = activeTab['meta'];
        }
        break;
      case 'datatableGenericFormComponent':
        if (activeTab['metaFilters'] && activeTab['metaFilters']['type'] && activeTab['metaFilters']['type'].includes('sales-brief')) {
          if (activeTab['metaFilters']['customConfigTypes'].includes(this.leadType)) {
            if (activeTab['metaFilters']['tabsAdditionalCheck']) {
              this.getUpdatedTabConfigAfterChecks(activeTab['metaFilters']['tabsAdditionalCheck']);
            }
          }
        }
        break;
    }

    if (this.activeControlType === 'datatableDocuments' || this.activeControlType === 'creativesModal') {      
      this.isSummaryPaneHidden.emit(true);
    } else {
      this.isSummaryPaneHidden.emit(false);
    }

    if (dynamicTab) {
      this.selectedTabOption = activeTab;
    }

    this.dataShare.setTabChanged(true);
    this.mixPanelTabClickedEvent(activeTab);
  }

  filterTabs(data, option) {
    return data.filter(item => item.name !== option.name);
  }

  checkIfHidden() {
    if (this.adServer) {
      if (this.adServer === 'Invidi') return false;
    }
    return true;
  }

  getNewTabConfigsBasedOnCount(url, name, tabMode = true) {
    this.service.getTabCount(url).subscribe(result => {
      if (result > 0) {
        this.initialLoaded = false;
        if (tabMode) {
          this.getData(name);
        } else {
          this.formGroup = name;
          this.cdr.detectChanges();
        }
      }
    })
  }

  getUpdatedTabConfigAfterChecks(url_checks) {
    url_checks.forEach(el => {
        let url = '';
        let tabMode = true;
        if (el['appendUserId']) {
          tabMode = false;
          if (this.userId) {
            url = el.url + this.userId + '&';
          } else {
            this.getUserId().then(result => {
              this.userId = result;
              url = el.url + this.userId + '&';
              this.getNewTabConfigsBasedOnCount(url, el.tabConfigName, tabMode);
            });
          }
        } else {
          url = DatatableUrlReform.urlReform(el.url + this.urlId);
        }
        this.getNewTabConfigsBasedOnCount(url, el.tabConfigName, tabMode)
    })
  }

  getData(page_name) {
    if (page_name) {
      this.service.getTabConfiguration(page_name).subscribe((result: any) => {
        if (result.length > 0 && result[0]['meta'] && result[0]['meta']['tabsAdditionalCheck']) {
          this.getUpdatedTabConfigAfterChecks(result[0]['meta']['tabsAdditionalCheck']);
        }
        if (this.leadType) {
          let customConfigTypes = (result.length > 0 && result[0]['meta'] && result[0]['meta']['customConfigTypes']) ? result[0]['meta']['customConfigTypes'] : [];
          if (customConfigTypes.includes(this.leadType)) {
            this.getData(result[0]['meta']['customTabConfigName']);
            return;
          }
        }
        this.rowCount = {};
        this.dynamicTabData = [];
        this.result = result;
        this.getTabContainerWidth();
      });
    }
  }

  toggleView(event) {
    this.expandTable.emit(event);
  }

  updateCount(event) {
    if (isNaN(event) || event === null) {
      this.getTabCount();
    } else {
      this.rowCount[this.active] = event;
    }
  }

  getTabCountFuncs(element, totalTabs, index) {
    if (this.id && !element.countEndPoint.includes(this.id)) {
      element.id = this.id;
      element.countEndPoint = DatatableUrlReform.urlReform(element.countEndPoint + this.id);
    }
    if (element.metaFilters) {
      if (element.controlType === 'datatableDocuments') {
        if (element.countEndPoint.includes('get_all_documents_count')) {
          element.countEndPoint = element.countEndPoint;
        } else {
          element.countEndPoint = element.countEndPoint + this.urlId + '/get_all_documents_count/';
        }
      } else if (element.controlType === 'dataTableDocumentsGeneric') {
        element.countEndPoint = element.countEndPoint;
      } else {
        if (element && element['metaFilters'] && element['metaFilters']['type'] && element['metaFilters']['appendUserId']) {
          if (this.userId) {
            element.countEndPoint = element.countEndPoint;
          } else {
            this.getUserId().then(result => {
              this.userId = result;
              element.countEndPoint = element.countEndPoint + this.userId + '&';
            });
          }
        } else if (element && element['metaFilters'] && element['metaFilters']['type'] && element['metaFilters']['type'].includes('isGenericComponent')) {
          element.countEndPoint = element.countEndPoint + this.urlId + '/documentsCount/';
        } else if (element && element['metaFilters'] && element['metaFilters']['type'] && element['metaFilters']['type'].includes('isScreenShotComponent')) {
          if (!element.countEndPoint.includes('campaign')) {
            element.countEndPoint = element.countEndPoint + 'campaign=';
          }
        } else if (element && element['metaFilters'] && element['metaFilters']['type'] && element['metaFilters']['type'].includes('isChannelsComponent')) {
          if (element.countEndPoint.includes('/documentsCount/')) {
            element.countEndPoint = element.countEndPoint;
          } else {
            element.countEndPoint = element.countEndPoint + '/documentsCount/';
          }
        } else if (element && element['metaFilters'] && element['metaFilters']['type'] && element['metaFilters']['type'].includes('tickets-lead')) {
          element.countEndPoint = element.countEndPoint;
        } else if (element && element['metaFilters'] && element['metaFilters']['type'] && element['metaFilters']['type'].includes('sales-brief')) {
          this.loaded = true;
        } else {
          element.countEndPoint = element.countEndPoint.concat('&', this.service.toQueryParams(DtExtraFilterUtils.getMetaFilter(element.metaFilters)));
        }
      }
    }

    if (element.countEndPoint) {
      
      let url = element.countEndPoint;
      if (url.includes('dateRange')) {
        let today = format(new Date(), 'yyyy-MM-dd');
        url = url.replaceAll('{dateRange}', today);
      }

      if (this.urlId && !this.id && element.controlType !== 'datatableDocuments' && !(element.metaFilters && element.metaFilters['type'].includes('tickets-lead'))) {
        url += this.urlId;
      }

      if (element && element['metaFilters'] && element['metaFilters']['type'] && element['metaFilters']['type'].includes('isGenericComponent')
        && element['metaFilters']['isGenericDocument']) {
        url = url.slice(0, url.length - this.urlId.length);
      }

      if (this.externalDatatableFilterParams && !element['metaFilters']) {
        if (Object.keys(this.externalDatatableFilterParams).length > 0) {
          url = url + Object.entries(this.externalDatatableFilterParams).map((el) => {
            return el[0] + '=' + el[1];;
          }).join('&');
          this.getTotalCount(element, url, totalTabs, index);
        }
      } else if (this.externalDatatableFilterParams && element['metaFilters']) {
        if (element['metaFilters']['useCustomDataConfig']) {
          this.getCountForMetricsTabs(element, totalTabs, index);
        } else if (element['metaFilters']['appendUserId']) {
          if (!this.userId) {
            this.getUserId().then(result => {
              this.userId = result;
              url = url + this.userId + '&';
              if (Object.keys(this.externalDatatableFilterParams).length > 0) {
                url = url + Object.entries(this.externalDatatableFilterParams).map((el) => {
                  return el[0] + '=' + el[1];;
                }).join('&');
                this.getTotalCount(element, url, totalTabs, index);
              } else {
                this.getTotalCount(element, url, totalTabs, index);
              }
            })
          } else {
            if (Object.keys(this.externalDatatableFilterParams).length > 0) {
              url = url + Object.entries(this.externalDatatableFilterParams).map((el) => {
                return el[0] + '=' + el[1];;
              }).join('&');
              this.getTotalCount(element, url, totalTabs, index);
            } else {
              this.getTotalCount(element, url, totalTabs, index);
            }
          }
        } else if (element['metaFilters']['appendTeamId']) {
          if (!this.teamId) {
            this.getUserId().then(result => {
              this.userId = result;
              this.getTeamId().then(result => {
                this.teamId = result;
                url = url + this.teamId + '&';
                if (Object.keys(this.externalDatatableFilterParams).length > 0) {
                  url = url + Object.entries(this.externalDatatableFilterParams).map((el) => {
                    return el[0] + '=' + el[1];;
                  }).join('&');
                  this.getTotalCount(element, url, totalTabs, index);
                } else {
                  this.getTotalCount(element, url, totalTabs, index);
                }
              })
            })
          } else {
            if (Object.keys(this.externalDatatableFilterParams).length > 0) {
              url = url + Object.entries(this.externalDatatableFilterParams).map((el) => {
                return el[0] + '=' + el[1];;
              }).join('&');
              this.getTotalCount(element, url, totalTabs, index);
            } else {
              this.getTotalCount(element, url, totalTabs, index);
            }
          }
        }
      } else {
        this.getTotalCount(element, url, totalTabs, index);
      }
    } else {
      this.loaded = true;
    }
  }

  getTabCount() {
    if (this.data) {
      const totalTabs = this.data.length + this.dynamicTabData.length;
      this.data.forEach((element, index) => {
        this.getTabCountFuncs(element, totalTabs, index);
      });

      // Load for Dynamic Data
      this.dynamicTabData.forEach((element, index) => {
        this.getTabCountFuncs(element, totalTabs, this.data.length + index);
      })
    }
  }

  getCountForMetricsTabs(element, totalTabs, index) {
    let submissionParams = {};
    let filters = {};

    switch (element['metaFilters']['type']) {
      case 'programmatic-overall':
        submissionParams = {
          "report_parameters": {
            "date_range": {
              "start_date": this.externalDatatableFilterParams['date__range'] ? this.externalDatatableFilterParams['date__range'].split(',')[0] : format(startOfMonth(new Date()), 'yyyy-MM-dd'),
              "end_date": this.externalDatatableFilterParams['date__range'] ? this.externalDatatableFilterParams['date__range'].split(',')[1] : format(endOfMonth(new Date()), 'yyyy-MM-dd')
            },
            "dimensions": ["partner__name", "partner_id"],
            "metrics": ["impressions", "inventory", "revenue_in_dollars", "revenue"],
            "calculated_metrics": {
              "fill_rate": "data.apply(lambda row: min(1, row.impressions__sum/row.inventory__sum) * 100 if row.inventory__sum > 0 else 0, axis = 1)",
              "revenue_trend": "data.apply(lambda row: get_revenue_trade_marker(datetime.date.today() + relativedelta(days=-1), 'revenue', row.partner_id), axis=1)"
            },
            "meta_in_response": "True"
          }
        }
        if (this.externalDatatableFilterParams['partner__name'] && this.externalDatatableFilterParams['partner__name'].length > 0) {
          let partnerFilters = [];
          this.externalDatatableFilterParams['partner__name'].forEach(partner => {
            let filter = {
              'field': 'partner__name',
              'value': partner,
              'operator_string': '=',
              'include': true
            }
            partnerFilters.push(filter);
          })

          submissionParams['report_parameters']['dimension_filters'] = [{
            'filters': partnerFilters,
            'operator_string': 'or'
          }];
        }
        filters = {};
        break;
      case 'programmatic-partner':
        submissionParams = {
          "report_parameters": {
            "time_dimension": "day",
            "date_range": {
              "start_date": this.externalDatatableFilterParams['date__range'] ? this.externalDatatableFilterParams['date__range'].split(',')[0] : format(startOfMonth(new Date()), 'yyyy-MM-dd'),
              "end_date": this.externalDatatableFilterParams['date__range'] ? this.externalDatatableFilterParams['date__range'].split(',')[1] : format(endOfMonth(new Date()), 'yyyy-MM-dd')
            },
            "dimensions": ["partner__name"],
            "metrics": ["impressions", "inventory", "revenue_in_dollars", "revenue"],
            "calculated_metrics": {
              "fill_rate": "data.apply(lambda row: min(1, row.impressions__sum/row.inventory__sum) * 100 if row.inventory__sum > 0 else 0, axis = 1)"
            },
            "meta_in_response": "True"
          }
        }
        filters = { "partner__name": element['name'] }
        break;
    }

    if (this.externalDatatableFilterParams['inventory_type']) {
      filters = { ...filters, 'inventory_type': this.externalDatatableFilterParams['inventory_type'] };
    } else {
      filters = { ...filters };
    }

    this.service.getProgrammaticDeliveryDataMetrics(submissionParams, filters).subscribe(result => {
      if (totalTabs === index + 1) {
        this.loaded = true;
      }
      this.rowCount[element.name] = this.externalDatatableFilterParams ? parseInt(result.recordsTotal) : parseInt(result);
      this.getRowCount(element.name, element.countEndPoint);
    })
  }

  getTotalCount(element, url, totalTabs, index) {
    this.rowCount[element.name] = 0;
    if (element.meta && element.meta.type === "widget_tab" && element.meta.appendDate) {
      url = url + format(new Date(), 'yyyy-MM-dd');
    }
    if(this.externalParams){
      url += this.service.toQueryParams(this.filters);
       this.service.postBaseURL(url, this.externalParams)
      .subscribe((result) => {
        if (totalTabs === index + 1) {
          this.loaded = true;
        }
        this.rowCount[element.name] = result.results.length;
        this.getRowCount(element.name, element.countEndPoint);
      });
    } else {
      this.service.getTabCount(url).subscribe(result => {
        if (totalTabs === index + 1) {
          this.loaded = true;
        }
        this.rowCount[element.name] = (this.externalDatatableFilterParams || (element.metaFilters && element.metaFilters['type'] && element.metaFilters['type'].includes('tickets-lead'))) ? parseInt(result.recordsTotal) : parseInt(result);
        this.getRowCount(element.name, element.countEndPoint);
      });
    }
  }

  getRowCount(name, url) {
    if (name && name !== null && url && url !== null) {
      if (name in this.rowCount) {
        if (this.rowCount)
          if (this.rowCount[name] !== "") {
            return "(" + this.rowCount[name].toString() + ")";
          } else {
            return '(0)';
          }
      }
    }
  }

  displayDataChangeDetech(event) {
    this.displayDataChange.emit(event);
  }


  formAction(action) {
    if (action === 'reset') {
      this.isReset = true;
      this.isAction = true;
    } else {
      this.isUpdate = true;
    }
  }

  onFormLoad(event) {
    if (event) {
      this.isReset = false;
      this.isUpdate = false;
      this.isAction = false;
    } else {
      this.isAction = true;
    }
  }

  // Function to get Tabs
  getTabs() {
    this.data = [];
    this.dynamicTabData = [];
    if (this.result && this.result[0]) {
      if (this.loopValue !== undefined && this.loopValue.length > 0) {
        // Load the overall tab
        this.data = [this.result[0].tab[0]];
        // Loop through the loop value and generate tabs
        this.loopValue.forEach((value, index) => {
          const loopTab = { ...this.result[0].tab[1] };
          loopTab['countEndPoint'] = loopTab['countEndPoint'];
          loopTab['name'] = value.name;
          loopTab['displayName'] = value.displayName;
          loopTab['orderingNumber'] = loopTab['orderingNumber'] + index;
          if (index < this.showMax - 2) {
            this.data.push(loopTab);
          } else {
            this.dynamicTabData.push(loopTab);
          }
        });
        if (this.dynamicTabData.length > 0) {
          this.selectedTabOption = this.dynamicTabData[0];
        }
      } else {

        this.data = [];
        // Loop through the loop value and generate tabs
        this.result[0].tab.forEach((value, index) => {
          if (index < this.showMax) {
            this.data.push(value);
          } else {
            this.dynamicTabData.push(value);
          }
        });
        if (this.dynamicTabData.length > 0) {
          this.selectedTabOption = this.dynamicTabData[0];
        }
      }
      this.getTabCount();
      if (this.data && this.data[0] && !this.entityTabload) {
        if (this.loadFromSubscription) {
          let tab = this.data.find(item => item.displayName ? item.displayName === this.loadFromSubscription : item.name === this.loadFromSubscription);
          if (tab) {
            this.loadTab(tab);
          } else {
            this.loadTab(this.data[0]);
          }
        } else {
          if (this.currentTab && this.data.includes(this.currentTab)) {
            this.loadTab(this.currentTab);
          } else {
            // load specific tab initially
            if(this.currentTabOnLoad) {
               const index = this.data.findIndex(el => el.displayName === this.currentTabOnLoad);
               if(index > -1) {
                this.loadTab(this.data[index]);
               } else {
                this.loadTab(this.data[0]);
               }
            } else {
              this.loadTab(this.data[0]);
            }
          }
        }
      }
      this.isShowAble = this.result[0].isShowAble;
      this.cdr.detectChanges();
    }
  }

  // Function to get Width of Tab Container
  calculateTabWidth(tabContainerWidth: number) {
    if (this.loopValue !== undefined && this.loopValue.length > 0) {
      let loopValue = [{ name: 'Overall' }, ...this.loopValue];
      this.showMax = this.getMaxIndex(loopValue, true, tabContainerWidth);
    } else {
      if (this.result && Array.isArray(this.result) && this.result.length > 0) {
        this.showMax = this.getMaxIndex(this.result[0]['tab'], false, tabContainerWidth);
      }
    }
  }

  // Function to get Container Width
  getTabContainerWidth() {
    const tableOptions = document.getElementById('menus');
    if (tableOptions) {
      const parentWidth = document.getElementById('tabs').offsetWidth;
      const tabContainerWidth = parentWidth - tableOptions.offsetWidth - 225;
      if (tabContainerWidth) {
        this.calculateTabWidth(tabContainerWidth);
        this.initialLoaded = false;
        this.getTabs();
      }
    } else {
      if (!this.initialLoaded) {
        this.getTabs();
        this.initialLoaded = true;
      }
    }
  }

  // Function to Get Maximum Count of Tabs That can be Displayed
  getMaxIndex(array: any, isIndirect: boolean, tabContainerWidth: number): number {
    let tabLength = 0;
    let index = 0;
    array.forEach(element => {
      if (isIndirect) {
        tabLength = tabLength + (element.name.length + 6) * 7 + 32;
      } else {
        tabLength = tabLength + (element.displayName.length + 6) * 7 + 32;
      }
      if (tabLength < tabContainerWidth) {
        index++;
      }
    });
    return index;
  }

  // Function for Mixpanel Tracking
  mixPanelTabClickedEvent(activeTab: any) {
    this.mixpanelService.tabClicked(activeTab.displayName, this.isDynamicTabExpanded);
  }
  
  // Append Entity Tab to Existing Tab
  appendEntityTab() {
    if (this.showEntityTab) {
      if (this.result && this.result[0] && this.result[0].tab) {
        this.result[0].tab.push(this.entityTabData);
        this.entityTabload = true;
        this.getTabs();
        this.selectedTabOption = this.entityTabData;
      }
    }
  }

  // Remove Entity Tab
  removeEntityTab() {
    if (this.result && this.result[0] && this.result[0].tab && this.entityTabData && this.result[0].tab.length>0) {
      this.result[0].tab.forEach(element => {
        if (element == this.entityTabData) {
          this.result[0].tab.splice(this.result[0].tab.indexOf(element), 1);
        }
      });
    }
  }

  ngOnDestroy() {
    this.documentReloadSubscription.unsubscribe();
    this.tabReloadSubscription.unsubscribe();
    this.reloadSubscription.unsubscribe();
    this.entityTabSubscription.unsubscribe();
    this.reloadTabCountSubscription.unsubscribe();
  }
}
