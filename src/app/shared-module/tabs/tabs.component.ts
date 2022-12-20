import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, OnInit, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { format, toDate, addDays } from 'date-fns/esm';
import { DatatableUrlReform } from '../../_utility/DatatableUrlReform';
import { bottomHalfLoadingAnimation } from '../_shared-utility/dataLoadingAnimations';
import { DtExtraFilterUtils } from '../datatable/_utils/dtExtrafilter';
import { UtilsService } from 'src/app/_services/utils.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { MixpanelService } from '../../_services/mixpanel.service';
import { filter, map } from 'rxjs/operators';
import { lastValueFrom, Observable } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class TabsComponent implements OnInit, OnChanges, AfterViewInit {
  @Output() expandTable = new EventEmitter<Boolean>();
  @Output() displayDataChange = new EventEmitter<any>();
  @Output() isSummaryPaneHidden = new EventEmitter<Boolean>();
  @Output() outputData = new EventEmitter<any>();
  @Output() selectedRows = new EventEmitter<any>();
  @Output() changeActiveTab = new EventEmitter<any>();
  @Output() searchText = new EventEmitter<any>();
  @Output() filterParams = new EventEmitter<any>();
  @Output() dropDownActionEmitter = new EventEmitter<{}>();
  @Output() tabs = new EventEmitter<{}>();
  @Input() id: string;
  @Input() pageName: string;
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
  @Input() externalParams: any;
  @Input() isTabInSidePane: Boolean;
  @Input() public loopValue = [];
  @Input() public filters: any;
  @Input() public isSimulationTargeting: Boolean = false;
  @Input() public simulationData;
  @Input() public currentTabOnLoad;
  @Input() defaultSelectAll: boolean = false;
  @Input() tableUniqueId: string = '0';
  @Input() rowIndicator: boolean;
  @Input() programatic: boolean = false;
  isReset = false;
  isUpdate = 0;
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
  permission: string;
  /* Document URLs */
  roDocUrl = '';
  dealGridUrl = '';
  supportingDocsUrl = '';

  documentsGenericMeta;
  tabReloadSubscription;
  reloadSubscription;
  enableSearch: boolean = false;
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
  title: string;
  firstTab = true;
  entityTabDataOnNavigation;
  reportParams = {
    'date_range': {
      'start_date': '',
      'end_date': ''
    },
    'dimensions': [],
    'metrics': [],
    'dimension_filters': []
  };
  currentReportParams: any;
  
  constructor(private service: ApiService,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private utilService: UtilsService,
    private userService: UserService,
    private mixpanelService: MixpanelService) {
      this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
        if (result === true) {
          this.loaded = false;
          this.getTabCount();
          setTimeout(() => {
            this.loaded = true;
          }, 1500);
          this.isAction = true;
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
      this.entityTabSubscription = this.dataShare.getEntityTab().subscribe(tab => {
        if (tab) {
          const tabAlreadyExistIndex = this.result?.[0]?.tab ? this.result[0].tab.findIndex(el => el.displayName === tab['displayName']) : -1;
          if(tabAlreadyExistIndex > -1 && this.result?.[0]?.tab?.[tabAlreadyExistIndex]?.displayName) {
            this.loadTabFromSubscription(this.result[0].tab[tabAlreadyExistIndex].displayName);
            return;
          }
          this.removeEntityTab();
          this.showEntityTab = true;
          this.entityTabData = tab;
          this.appendEntityTab();
          this.loadTab(tab);
          this.cdr.detectChanges();
        }
      });
      this.dataShare.getToggleWidgets().subscribe(result => {
        if (result) {
          this.removeEntityTab();
        }
      });

      if (this.router && this.router.getCurrentNavigation()) {
        if (this.router.getCurrentNavigation().extras && this.router.getCurrentNavigation().extras.state) {
          this.entityTabDataOnNavigation = this.router.getCurrentNavigation().extras.state;
        }
      }
      
      router.events.pipe(
        filter(event => event instanceof NavigationEnd)  
      ).subscribe((event: NavigationEnd) => {
        this.currentTab = undefined;
        this.dataShare.setEntityTab(this.currentTab);
      });
  }

  ngOnInit() {
    this.urlId = this.route.snapshot.paramMap.get("id");
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
    this.getData(this.pageName);
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.initialLoaded) {
        this.getTabContainerWidth();
      }
    }, 500);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.externalParams && (changes.externalParams.firstChange || !Utility.deepEqual(changes.externalParams.previousValue, changes.externalParams.currentValue))) {
      let dimension_filter = {
        'filters': []
      };
      this.reportParams.dimension_filters = [];
      Object.entries(changes.externalParams.currentValue).forEach(([key, value]: any) => {
        if (key == 'MonthRange') {
          this.reportParams.date_range.start_date = value.split(',')[0];
          this.reportParams.date_range.end_date = value.split(',')[1];
        } else if (value?.length || (!Array.isArray(value) && value)) {
          if (Array.isArray(value)) {
            value = value.map(value => value?.id ? value.id : value);
          }
          dimension_filter.filters.push({
            'field': key,
            'include': true,
            'operator_string': Array.isArray(value) ? 'in' : '=',
            'value': value
          });
        }
      });
      this.reportParams.dimension_filters.push(dimension_filter);
      if (!changes.externalParams.firstChange) {
        this.loaded = true;
        let params = { ...this.currentTab.meta.params };
        params.date_range = { ...this.reportParams.date_range };
        if (params.dimension_filters?.length) {
          params.dimension_filters[0].filters = [...params.dimension_filters[0].filters, ...this.reportParams.dimension_filters[0].filters];
        } else {
          params.dimension_filters = [{ filters: [...this.reportParams.dimension_filters[0].filters] }];
        }
        this.currentReportParams = { report_parameters: { ...params } };
        this.getTabCount();
      }
    }
    if (changes.pageName?.currentValue && !changes.pageName.firstChange) {
      this.getData(changes.pageName.currentValue);
      lastValueFrom(this.pageConfig.getButtonConfig('targetingDatatable')).then(result => {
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

    if (changes.filters?.currentValue && !changes.filters.firstChange) {
      this.datatableFilterParams = Object.assign({}, this.filters);
      this.getTabContainerWidth();
    }

    if (changes?.loopValue?.currentValue && !changes.loopValue.firstChange) {
      this.getData(this.pageName);
    }

    if (changes?.datatableFilterParams?.currentValue && !changes.datatableFilterParams.firstChange) {
      this.loaded = false;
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

  getUserDetails() {
    let data = { ...this.userService.userProfileDetails };
    this.userId = data?.id;
    this.teamId = data?.team;
  }

  loadTab(activeTab: any, dynamicTab = false) {
    this.currentTab = activeTab;
    this.active = activeTab.name;
    this.activeControlType = activeTab.controlType;
    this.formGroup = activeTab.formGroup;
    this.changeActiveTab.emit(activeTab);
    if (this.externalParams) {
      let params = { ...this.currentTab.meta.params };
      params.date_range = { ...this.reportParams.date_range };
      if (params.dimension_filters?.length) {
        params.dimension_filters[0].filters = [...params.dimension_filters[0].filters, ...this.reportParams.dimension_filters[0].filters];
      } else {
        params.dimension_filters = [{ filters: [...this.reportParams.dimension_filters[0].filters] }];
      }
      this.currentReportParams = { report_parameters: { ...params } };
    }
    switch (activeTab.controlType) {
      case 'datatable':
        if (activeTab['metaFilters']?.['type'] && activeTab['metaFilters']['type'].includes('programmatic')) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = {
            ...this.customConfig,
            url: activeTab.countEndPoint,
            name: activeTab.name
          }
        } else if (activeTab['metaFilters']?.['type'] && activeTab['metaFilters']['type'].includes('tickets-lead')) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = {
            ...this.customConfig,
            url: activeTab.countEndPoint,
            name: activeTab.name
          }
        } else if (activeTab['metaFilters'] && activeTab['metaFilters']?.['appendUserId']) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = {
            ...this.customConfig,
            url: activeTab.countEndPoint + this.userId,
            name: activeTab.name
          }
        } else if (activeTab['metaFilters'] && activeTab['metaFilters']['url']) {
          this.activeConfig = activeTab.dataConfig;
          this.customConfig = activeTab['metaFilters'];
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
        if (activeTab?.metaFilters?.type.includes('sales') && activeTab?.metaFilters?.customConfigTypes.includes(this.leadType) && activeTab?.metaFilters?.tabsAdditionalCheck) {
          this.formGroup = '';
          this.getUpdatedTabConfigAfterChecks(activeTab['metaFilters']['tabsAdditionalCheck']);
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
    
    if(activeTab && activeTab['meta'] && activeTab['meta']['limit']) {
      this.limit = !isNaN(activeTab['meta']['limit']) ? activeTab['meta']['limit'] : this.limit;
    }

    if (this.firstTab) {
      this.mixPanelTabClickedEvent(activeTab);
    } else {
      this.firstTab = false;
    }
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
            this.getUserDetails();
            url = el.url + this.userId + '&';
            this.getNewTabConfigsBasedOnCount(url, el.tabConfigName, tabMode);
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
        this.tabs.emit(result);
        if (Array.isArray(result) && result.length > 0 && result[0]['meta'] && result[0]['meta']['tabsAdditionalCheck']) {
          this.getUpdatedTabConfigAfterChecks(result[0]['meta']['tabsAdditionalCheck']);
        }
        if (this.leadType) {
          let customConfigTypes = (Array.isArray(result) && result.length > 0 && result[0]['meta'] && result[0]['meta']['customConfigTypes']) ? result[0]['meta']['customConfigTypes'] : [];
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
    if (this.id &&  element.countEndPoint && !element.countEndPoint.includes(this.id)) {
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
        if (element?.metaFilters?.type && element['metaFilters']['appendUserId']) {
          if (this.userId) {
            element.countEndPoint = element.countEndPoint;
          } else {
            this.getUserDetails();
            element.countEndPoint = element.countEndPoint + this.userId + '&';
          }
        } else if (element?.metaFilters?.type && element['metaFilters']['type'].includes('isGenericComponent')) {
          element.countEndPoint = element.countEndPoint + this.urlId + '/documentsCount/';
        } else if (element?.metaFilters?.type && element['metaFilters']['type'].includes('isScreenShotComponent')) {
          if (!element.countEndPoint.includes('campaign')) {
            element.countEndPoint = element.countEndPoint + 'campaign=';
          }
        } else if (element?.metaFilters?.type && element['metaFilters']['type'].includes('isChannelsComponent')) {
          if (element.countEndPoint.includes('/documentsCount/')) {
            element.countEndPoint = element.countEndPoint;
          } else {
            element.countEndPoint = element.countEndPoint + '/documentsCount/';
          }
        } else if (element?.metaFilters?.type && element['metaFilters']['type'].includes('tickets-lead')) {
          element.countEndPoint = element.countEndPoint;
        } else if (element?.metaFilters?.type && element['metaFilters']['type'].includes('sales-brief')) {
          this.loaded = true;
        } else {
          element.countEndPoint = element?.countEndPoint ? element.countEndPoint.concat('&', this.service.toQueryParams(DtExtraFilterUtils.getMetaFilter(element.metaFilters))) : '';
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

      if (element?.metaFilters?.type && element['metaFilters']['type'].includes('isGenericComponent')
        && element['metaFilters']['isGenericDocument']) {
        url = url.slice(0, url.length - this.urlId.length);
      }

      if (this.datatableFilterParams) {
        if (!this.externalDatatableFilterParams) {
          this.externalDatatableFilterParams = {};
        }
        this.externalDatatableFilterParams = Object.assign(this.externalDatatableFilterParams, this.datatableFilterParams);
      }
      if (element['metaFilters']) {
        if (element['metaFilters']['useCustomDataConfig']) {
          this.getCountForMetricsTabs(element, totalTabs, index, url);
          return;
        }
        if (!this.teamId) {
          this.getUserDetails();
        }
        if (element['metaFilters']['appendUserId']) {
          url = url + this.userId + '&';
        }
        if (element['metaFilters']['appendTeamId']) {
          url = url + this.teamId + '&';
        }
      }
      if (this.externalDatatableFilterParams && Object.keys(this.externalDatatableFilterParams).length) {
        url = url + Object.entries(this.externalDatatableFilterParams).map((el) => {
          return el[0] + '=' + el[1];;
        }).join('&');
      }
      this.getTotalCount(element, url, totalTabs, index);
    } else {
      this.loaded = true;
    }
    this.cdr.detectChanges();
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

  getCountForMetricsTabs(element, totalTabs, index, url: string) {
    let submissionParams = {};
    let filters = {};

    switch (element['metaFilters']['type']) {
      case 'programmatic-overall':
        submissionParams = {
          "reports": [
            {
              "view": "core.views.ProgrammaticPartnerDailyDeliveryViewSet",
              "report_parameters": {
                "date_range": {
                  "start_date": this.externalDatatableFilterParams['date__range'].split(',')[0],
                  "end_date": this.externalDatatableFilterParams['date__range'].split(',')[1]
                },
                "dimensions": [
                  "partner__name",
                  "partner_id"
                ],
                "metrics": [
                  "impressions",
                  "inventory",
                  "raw_revenue",
                  "translated_revenue"
                ],
                "calculated_metrics": [
                  {
                    "name": "translated_ecpm",
                    "formula": "(translated_revenue__sum * 1000) / impressions__sum",
                    "returnType": "float"
                  },
                  {
                    "name": "raw_ecpm",
                    "formula": "(raw_revenue__sum * 1000) /impressions__sum",
                    "returnType": "float"
                  }
                ]
              }
            },
            {
              "view": "core.views.ProgrammaticPartnerDailyDeliveryViewSet",
              "report_parameters": {
                "date_range": {
                  "start_date": Utility.toISOLocal(toDate(addDays(new Date(), -7))).split('T')[0],
                  "end_date": Utility.toISOLocal(toDate(addDays(new Date(), -1))).split('T')[0]
                },
                "dimensions": [
                  "partner__name",
                  "partner_id"
                ],
                "metrics": [
                  {
                    "name": "revenue",
                    "alias": "revenue_for_trend"
                  }
                ],
                "calculated_metrics": [
                  {
                    "name": "revenue__avg",
                    "formula": "revenue_for_trend / 7",
                    "returnType": "float"
                  }
                ]
              }
            },
            {
              "view": "core.views.ProgrammaticPartnerDailyDeliveryViewSet",
              "report_parameters": {
                "date_range": {
                  "start_date": Utility.toISOLocal(toDate(new Date())).split('T')[0],
                  "end_date": Utility.toISOLocal(toDate(new Date())).split('T')[0]
                },
                "dimensions": [
                  "partner__name",
                  "partner_id"
                ],                
                "metrics": [
                  {
                    "name": "revenue",
                    "alias": "today_revenue"
                  }
                ]
              }
            }
          ],
          "metrics": [
            {
              "name": "revenue_trend",
              "formula": "(today_revenue - revenue__avg) / ((revenue__avg + today_revenue) * 1.0 / 2) * 100",
              "returnType": "float"
            }
          ]
        };
        if (this.externalDatatableFilterParams['partner__name']?.length) {
          submissionParams['reports'][0]['report_parameters']['dimension_filters'] = [{
            'filters': [{
              'field': 'partner__name',
              'value': this.externalDatatableFilterParams['partner__name'].join(','),
              'operator_string': 'in',
              'include': true
            }]
          }];
        }
    
        this.service.postBaseURL('core/report/', submissionParams).pipe(map(result => { return { results: result } })).subscribe((result) => {
          if (totalTabs === index + 1) {
            this.loaded = true;
          }
          this.rowCount[element.name] = result.results.length;
          this.getRowCount(element.name, element.countEndPoint);
        });
        break;
      case 'programmatic-partner':
        submissionParams = {
          "report_parameters": {
            "time_dimension": "day",
            "date_range": {
              "start_date": this.externalDatatableFilterParams['date__range'].split(',')[0],
              "end_date": this.externalDatatableFilterParams['date__range'].split(',')[1]
            },
            "dimensions": ["partner__name"],
            "metrics": ["impressions", "inventory", "raw_revenue", "translated_revenue"],
            "meta_in_response": "True"
          }
        }
        filters = { "partner__name": element['name'] }

        if (this.externalDatatableFilterParams['inventory_type']) {
          filters = { ...filters, 'inventory_type': this.externalDatatableFilterParams['inventory_type'] };
        } else {
          filters = { ...filters };
        }
    
        this.service.getProgrammaticDeliveryDataMetrics(submissionParams, filters).subscribe(result => {
          if (totalTabs === index + 1) {
            this.loaded = true;
          }
          this.rowCount[element.name] = result.results.length;
          this.getRowCount(element.name, element.countEndPoint);
        })
        break;
    }
  }

  getTotalCount(element, url, totalTabs, index) {
    this.rowCount[element.name] = 0;
    if (element.meta && element.meta.type === "widget_tab" && element.meta.appendDate) {
      url = url + format(new Date(), 'yyyy-MM-dd');
    }
    let api: Observable<any>;
    if (this.externalParams) {
      let params = { ...element.meta.params };
      params.date_range = { ...this.reportParams.date_range };
      if (params.dimension_filters?.length) {
        params.dimension_filters[0].filters = [...params.dimension_filters[0].filters, ...this.reportParams.dimension_filters[0].filters];
      } else {
        params.dimension_filters = [{ filters: [...this.reportParams.dimension_filters[0].filters] }];
      }
      params = { report_parameters: { ...params } };
      api = this.service.postBaseURL(url, params);
    } else if (!this.programatic) {
      api = this.service.getTabCount(url);
    }
    api.subscribe(result => {
      if (totalTabs === index + 1) {
        this.loaded = true;
        this.cdr.detectChanges();
      }
      this.rowCount[element.name] = this.externalParams ? result.results.length : (typeof result == 'object' ? parseInt(result.recordsTotal) : parseInt(result));
      this.getRowCount(element.name, element.countEndPoint);
    })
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

  formAction(action) {
    if (action === 'reset') {
      this.isReset = true;
      this.isAction = true;
    } else {
      this.isUpdate += 1;
    }
  }

  onFormLoad(event) {
    if (event) {
      this.isReset = false;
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
        this.result[0]?.meta?.enableTitle ? this.title = this.result[0].title : '';
        this.data = [];
        // Loop through the loop value and generate tabs   
        if (this.showMax && this.entityTabDataOnNavigation?.entityTabData?.tabConfig?.displayName) {
          const findIndex = this.result[0].tab.findIndex(el => el.displayName === this.entityTabDataOnNavigation.entityTabData.tabConfig.displayName)
          if (findIndex === -1) {
            this.result[0].tab.splice(this.showMax, 0, this.entityTabDataOnNavigation.entityTabData.tabConfig);
          } else {
            if (findIndex === 5 && this.showMax > 5) {
              this.result[0].tab.splice(findIndex, 1);
              this.result[0].tab.splice(this.showMax, 0, this.entityTabDataOnNavigation.entityTabData.tabConfig);
            } else {
              this.currentTab = this.result[0].tab[findIndex];
            }
          }
        }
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
      // load dynamic tab , once all tab data is loaded
      if (this.entityTabDataOnNavigation?.entityTabData?.tabConfig?.name) {
        this.loadTab(this.currentTab.displayName !== this.entityTabDataOnNavigation.entityTabData.tabConfig.displayName ? this.entityTabDataOnNavigation.entityTabData.tabConfig : this.currentTab);
      }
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
    this.cdr.detectChanges();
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
    this.tabReloadSubscription.unsubscribe();
    this.reloadSubscription.unsubscribe();
    this.entityTabSubscription.unsubscribe();
  }
}
