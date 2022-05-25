import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { HistoryUtilsService } from '../../history-service/history-utils/history-utils.service';

@Component({
  selector: 'app-history-tabs',
  templateUrl: './history-tabs.component.html',
  styleUrls: ['./history-tabs.component.scss']
})
export class HistoryTabsComponent implements OnInit{
  @Input() isGlobal: boolean;
  @Input() public currentBreadCrumb: any;
  @Input() buttonConfig: any;
  @Input() flag: boolean;
  @Input() public activeUrl: string;
  @Input() public urlId: string;
  @Input() expandSidePane: boolean; 
  @Input() globalSearchTerm:string;
  @Output() detailData = new EventEmitter<{}>();
  @Output() pop = new EventEmitter<{}>();
  @Output() public enableSearch = new EventEmitter<{}>();
  @Output() public globalSearch = new EventEmitter<{}>();
  @Output() public switchToDebulgLogEvent = new EventEmitter<{}>();
  @Input() breadCrumbTitle:string;
  associationTab: string;
  selectedTab: any;
  metaData: any;
  tab: string;
  isShowDetailData = false;
  detailsData: any;
  contextualHisTabRouteArr = [];
  tabs = [];
  currentHistoryTab;
  loaded = false;
  title: string;
  changeHistory = false;
  errorLog = false;
  id: any;
  name: any;
  type: any;
  disablePane: boolean = false;
  mainTab: any;
  fromHistoryGlobal: boolean = false;
  globalName: string;
  breadCrumb = [];
  stickyHeaderTitle:Boolean = false;
  historyPaneDetailSubscription: Subscription;
  fromDatatable: boolean = false;

  constructor(private router: Router, private dataShare: DataShareService,
    private historyUtils: HistoryUtilsService, private cdr: ChangeDetectorRef,
    private service: ApiService) { 
      this.dataShare.getStickyHeaderTitle().subscribe(result => {
        if (result && result['data'] && result['data']['name'] && result['data']['id']) {
          let titleData = result['data'];
          if(titleData && this.router && this.router.url && !this.stickyHeaderTitle && this.isGlobal !== undefined && !this.fromDatatable) {
            this.getHistoryTabInfoBasedOnRoute(this.router.url);
          }
        }
      });
    }

  ngOnInit(){
    this.historyPaneDetailSubscription = this.dataShare.getHistoryPaneDetails().subscribe(event => {
      if(event['fromDatatable']) {
        this.fromDatatable = event['fromDatatable'];
        delete event['fromDatatable'];
        this.showDetailData(event);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.isGlobal) {
      if (changes.isGlobal.currentValue) {
        this.initialiseData();
      } else {
        this.getHistoryTabInfoBasedOnRoute(this.router.url);
      }
    }
    if (changes && changes.currentBreadCrumb && changes.currentBreadCrumb.currentValue) {
      this.fromHistoryGlobal = false;
      this.errorLog = false;
      this.switchToContextualHistoryTabs(changes.currentBreadCrumb.currentValue, true);
      if (this.globalName == "Change history") {
        this.selectedTab = this.tabs[0];
        this.tab = 'changeHistoryDetail';
      }
    }
    this.cdr.detectChanges();
  }

  initialiseData() {
    this.globalName = undefined;
    if (this.mainTab) {
      this.tab = this.mainTab;
    }
    this.tabs = [];
    this.detailsData = undefined;
    this.isShowDetailData = false;
    this.currentHistoryTab = 'globalHistoryTab';
    this.switchBetweenHistoryTabs('globalHistoryTab');
    this.getTabData(this.buttonConfig.meta['tab']);
  }

  getTabData(tabName) {
    this.service.getTabConfiguration(tabName).subscribe((result: any) => {
      if (result && result.length > 0 && result[0].tab.length > 0) {
        this.tabs = result[0].tab.sort((a, b) => a.orderingNumber - b.orderingNumber);
        if (!this.tab || this.tab === "") {
          this.tab = this.tabs[0].name;
          this.selectedTab = this.tabs[0];
          this.mainTab = this.tab;
        }
        let index = this.tabs.findIndex(ele => ele.name == this.tab);
        if (index < 0) {
          this.tab = this.tabs[0].name;
          this.selectedTab = this.tabs[0];
          this.mainTab = this.tab;
        }
      }
      //meta
      if (result[0].meta) {
        this.disablePane = result[0].meta['disablePane'] ? result[0].meta['disablePane'] : false;
        this.metaData = result[0].meta;
      }
      this.associationTab = this.selectedTab.meta ? (this.selectedTab.meta.hasOwnProperty('associationTab') ? this.selectedTab.meta['associationTab'] : '') : '';
      if(this.isGlobal && this.selectedTab.hasOwnProperty('meta')){
         this.globalSearch.emit(this.selectedTab.meta);
      }
    });
  }

  switchToContextualHistoryTabs(event: any, removed?: boolean) {
    if (this.isGlobal) {
      this.breadCrumb = [];
      this.fromHistoryGlobal = true;
      this.tab = event.tab;
    }

    if (!removed) {
      this.breadCrumb.push({ id: event['id'], name: event['name'], type: event['type'], data: event['data'],content_type_id:event['content_type_id'] });
      event['breadCrumb'] = this.breadCrumb;
    }
    this.currentHistoryTab = (event['type'] == 'lead' || event['type'] == 'LineItem') ? 'globalHistoryTab' : 'contextualHistoryTab';
    this.switchBetweenHistoryTabs('contextualHistoryTab', event);
    this.getTabData(this.buttonConfig.meta['detailTab']);
  }

  switchToConsoleLog(tab: any, event: any) {
    this.errorLog = true;
    this.breadCrumb.push({ id: this.detailsData['id'], name: 'Error Log', type: this.detailsData['type'], data: this.detailsData['data'], proposal: this.detailsData['proposal'] ? this.detailsData['proposal'] : '' });
    event['campaign'] = this.detailsData['campaign'] ? this.detailsData['campaign'] : '';
    event['proposal'] = this.detailsData['proposal'] ? this.detailsData['proposal'] : '';
    event['breadCrumb'] = this.breadCrumb;
    this.switchBetweenHistoryTabs(tab, event);
    this.currentHistoryTab = 'debugLogTab';
  }

  switchBetweenHistoryTabs(tab, event?) {
    switch (tab) {
      case ('globalHistoryTab'):
        this.loaded = true;
        this.isGlobal = true;

        break;

      case ('contextualHistoryTab'):
      case ('debugLogTab'):
        if (!this.fromHistoryGlobal && event.hasOwnProperty('tab')) {
          this.tab = event.tab;
        }
        if (!event.hasOwnProperty('globalName') || !event['globalName']) {
          event.globalName = this.globalName;
        }
        this.detailData.emit(event);
        if (this.globalName) {
          event.globalName = this.globalName;
        }
        this.globalName = event.globalName;
        this.detailsData = event;
        this.isGlobal = false;
        this.isShowDetailData = true;
        break;
    }
  }

  getTitledataFromStickyHeader() {
    let titleData = {};
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result && result['data'] && result['data']['name'] && result['data']['id']) {
        titleData = result['data'];
        return titleData;
      }
    });
    return titleData;
  }

  setContextualHistoryParams(titleData) {
    let paramsData: any;
    if (this.fromHistoryGlobal) {
      paramsData = this.detailsData;
    } else {
      this.breadCrumb.push({ id: titleData['id'], name: titleData['name'], type: titleData['type'], data: titleData ,'content_type_id': titleData['content_type_id']});
      paramsData = { 'id': this.urlId, 'name': titleData['name'], 'isShowDetailsData': true, 'type': titleData['type'], 
      'disablePane': false, 'globalName': this.breadCrumbTitle, 'data': titleData, 'breadCrumb': this.breadCrumb,'content_type_id': titleData['content_type_id'] };
      this.fromHistoryGlobal = true;
    }

    if (paramsData && paramsData['id'] && paramsData['name'] && paramsData['type']) {
      this.currentHistoryTab = (paramsData['type'] == 'lead' || paramsData['type'] == 'LineItem') ? 'globalHistoryTab' : 'contextualHistoryTab';
      this.isShowDetailData = true;
      this.loaded = true;
      this.switchBetweenHistoryTabs('contextualHistoryTab', paramsData);

    }
    if (this.buttonConfig && this.buttonConfig.meta.hasOwnProperty('detailTab') && this.buttonConfig.meta['detailTab']) {
      this.getTabData(this.buttonConfig.meta['detailTab']);
    }
  }

  getHistoryTabInfoBasedOnRoute(route) {
    if(this.fromDatatable) {
      return;
    }
    let titleData = this.historyUtils.getTitledataFromStickyHeader();
    if (titleData && Object.keys(titleData).length > 0) {
      this.stickyHeaderTitle = true;
      titleData['type'] = this.getRouteTypes(route);
      switch (true) {
        case (route.includes('goalDetail')):
          if (!this.fromHistoryGlobal) {
            this.breadCrumb.push({ id: titleData['campaign']['lead']['id'], name: titleData['campaign']['lead']['name'], type: this.getRouteTypes('leadDetail'), data: titleData['campaign']['lead'] });
            this.breadCrumbTitle == 'Comments' ? this.breadCrumb[this.breadCrumb.length - 1]['url'] = 'core/lead/' : '';
            this.breadCrumb.push({ id: titleData['campaign']['id'], name: titleData['campaign']['name'], type: this.getRouteTypes('campaignDetail'), data: titleData['campaign'] });
            this.breadCrumbTitle == 'Comments' ? this.breadCrumb[this.breadCrumb.length - 1]['url'] = 'core/campaign/' : '';
          }
          break;
        case (route.includes('proposalLineItemDetail')):
          if (!this.fromHistoryGlobal) {
            this.breadCrumb.push({ id: titleData['proposal']['lead']['id'], name: titleData['proposal']['lead']['name'], type: this.getRouteTypes('leadDetail'), data: titleData['proposal']['lead'] });
            this.breadCrumbTitle == 'Comments' ? this.breadCrumb[this.breadCrumb.length - 1]['url'] = 'core/lead/' : '';
            this.breadCrumb.push({ id: titleData['proposal']['id'], name: titleData['proposal']['name'], type: this.getRouteTypes('proposalDetail'), data: titleData['proposal'] });
            this.breadCrumbTitle == 'Comments' ? this.breadCrumb[this.breadCrumb.length - 1]['url'] = 'core/proposal/' : '';
          }
          break;
        case (route.includes('campaignDetail')):
          if (titleData) {
            if (!this.fromHistoryGlobal && titleData && titleData['lead']) {
              this.breadCrumb.push({ id: titleData['lead']['id'], name: titleData['lead']['name'], type: this.getRouteTypes('leadDetail'), data: titleData['lead'] });
              this.breadCrumbTitle == 'Comments' ? this.breadCrumb[this.breadCrumb.length - 1]['url'] = 'core/lead/' : '';
            }
          }
          break;
        case (route.includes('proposalDetail')):
          if (titleData) {
            if (!this.fromHistoryGlobal) {
              this.breadCrumb.push({ id: titleData['lead']['id'], name: titleData['lead']['name'], type: this.getRouteTypes('leadDetail'), data: titleData['lead'] });
              this.breadCrumbTitle == 'Comments' ? this.breadCrumb[this.breadCrumb.length - 1]['url'] = 'core/lead/' : '';
            }
          }
          break;
 
        case (route.includes('lineItemDetail')):
          if (titleData) {
            if (!this.fromHistoryGlobal) {
              this.breadCrumb.push({ id: titleData['lead']['id'], name: titleData['lead']['name'], type: this.getRouteTypes('leadDetail'), data: titleData['lead']});
              this.breadCrumbTitle == 'Comments' ? this.breadCrumb[this.breadCrumb.length - 1]['url'] = 'core/lead/' : '';
            }
          }
          break;
      }
      this.setContextualHistoryParams(titleData);
    }
  }

  getRouteTypes(route){
    let routeType;
    if(this.buttonConfig && this.buttonConfig.hasOwnProperty('meta') && this.buttonConfig['meta'].hasOwnProperty('routeTypes')){
      let routeTypes = this.buttonConfig['meta']['routeTypes'];
      let index = routeTypes.findIndex(ele=>route.includes(ele.key));
      if(index>=0){
        routeType = routeTypes[index]['type'];
      }
    }
    return routeType;
  }
  
  assignTab(tab: any) {
    this.tab = tab.name;
    this.mainTab = tab.name;
    if (tab && tab.name == 'pushHistory') {
      this.disablePane = true;
      this.fromHistoryGlobal = false;
    } else if (tab && tab.name == 'changeHistory') {
      this.breadCrumb = [];
      this.disablePane = false;
    }
    if (tab && tab.meta && tab.meta.hasOwnProperty('enableSearch')) {
      this.enableSearch.emit(tab.meta['enableSearch']);
    } else {
      this.enableSearch.emit(false);
    }
    this.selectedTab = tab;
  }

  showDetailData(event) {
    this.breadCrumb = [];
    this.fromHistoryGlobal = true;
    this.tabs = [];
    this.tab = undefined;
    event['disablePane'] = true;
    this.globalName = event.globalName;
    this.breadCrumb.push({ id: event['id'], name: event['name'], type: event['type'], data: event['data'],content_type_id: event['content_type_id'] });
    event['breadCrumb'] = this.breadCrumb;
    this.detailData.emit(event);
    this.detailsData = event;
    this.isShowDetailData = true;
    this.getTabData(event.tab);
    this.isGlobal = false;
  }

  ngOnDestroy() {
    this.historyPaneDetailSubscription.unsubscribe();
  }
}
