import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { HistoryUtilsService } from '../../history-service/history-utils/history-utils.service';

@Component({
  selector: 'app-history-tabs',
  templateUrl: './history-tabs.component.html',
  styleUrls: ['./history-tabs.component.scss']
})
export class HistoryTabsComponent implements OnInit {
  @Input() isGlobal: boolean;
  @Input() buttonConfig: any;
  @Output() detailData = new EventEmitter<{}>();
  @Output() public enableSearch = new EventEmitter<{}>();
  @Output() public switchToDebulgLogEvent = new EventEmitter<{}>();
  tab : string;
  isShowDetailData = false;
  detailsData: any;
  contextualHisTabRouteArr = [];
  tabs = [];
  currentHistoryTab;
  loaded = false;
  title: string;
  changeHistory = false;
  activeUrl: any;
  urlId: any;
  id: any;
  name: any;
  type: any;
  disablePane: boolean = false;
  mainTab: any;
  fromHistoryGlobal: boolean = false;
  globalName: string;
  constructor(private router: Router,private dataShare: DataShareService,
    private historyUtils: HistoryUtilsService,private cdr: ChangeDetectorRef,
    private service: ApiService) { }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void { 
  } 

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.isGlobal) {
      [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
      if(changes.isGlobal.currentValue){
        if(this.mainTab){
          this.tab = this.mainTab;
        }
        this.tabs = [];
        this.switchBetweenHistoryTabs('globalHistoryTab');
        this.getTabData(this.buttonConfig.meta['tab']);
        this.isShowDetailData = false;
      } else {
        this.getHistoryTabInfoBasedOnRoute(this.router.url);
      }
    }
    this.cdr.detectChanges();
  }

  getTabData(tabName) {
    this.service.getTabConfiguration(tabName).subscribe((result) => {
      if(result[0].tab.length > 0) {
        let tabs = result[0].tab.map(element => {
          if(element.meta && element.meta.hasOwnProperty('appendUrlEntity') && element.meta['appendUrlEntity']) {
            let urlEntity = this.getEntityBasedOnUrl();
            element.displayName = element.displayName +' '+ urlEntity;
          }
          return element;
        });
        this.tabs = tabs.sort((a, b) => a.orderingNumber - b.orderingNumber);
        if (!this.tab || this.tab === "") {
          this.tab = this.tabs[0].name;
          this.mainTab = this.tab;
        }
        let index = this.tabs.findIndex(ele => ele.name == this.tab);
        if (index < 0) {
          this.tab = this.tabs[0].name;
          this.mainTab = this.tab;
        }
      }
    });
  }

  switchBetweenHistoryTabs(tab, event?) {
    this.currentHistoryTab = tab;
    switch (tab) {
      case ('globalHistoryTab'):
        this.loaded = true;
        this.isGlobal = true;

        break;

      case ('contextualHistoryTab'):
      case ('debugLogTab'):
        if(event.hasOwnProperty('tab')){
          this.tab = event.tab;
        }
        if(!event.hasOwnProperty('globalName') || !event['globalName']){
          event.globalName = this.globalName;
        }
        this.detailData.emit(event);
        this.globalName = event.globalName;
        this.detailsData = event;  
        this.disablePane = event['disbalePane'];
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
    if(this.fromHistoryGlobal){
      paramsData = this.detailsData;
    } else {
      paramsData = { 'id': titleData['id'], 'name': titleData['name'], 'isShowDetailsData': true, 'type': titleData['type'], 'disablePane': true ,'globalName':'Change History'};
      this.fromHistoryGlobal = true;
    }
    
    if (paramsData && paramsData['id'] && paramsData['name']) {
      this.currentHistoryTab = 'contextualHistoryTab';
      this.isShowDetailData = true;
      this.loaded = true;
      this.switchBetweenHistoryTabs('contextualHistoryTab', paramsData);
    }
    if (this.buttonConfig.meta.hasOwnProperty('detailTab') && this.buttonConfig.meta['detailTab']) {
      this.getTabData(this.buttonConfig.meta['detailTab']);
    }
  }

  getHistoryTabInfoBasedOnRoute(route) {
    let titleData = this.historyUtils.getTitledataFromStickyHeader();
    if (titleData && Object.keys(titleData).length > 0) {
      switch (route) {
        case (route.includes('goalDetail')):
          if (titleData && titleData['campaign']) {
            titleData['campaign']['type'] = 'campaign';
            this.setContextualHistoryParams(titleData['campaign']);
          }
          break;
        case (route.includes('proposalLineItemDetail')):
          if (titleData && titleData['proposal']) {
            titleData['proposal']['type'] = 'proposal';
            this.setContextualHistoryParams(titleData['proposal']);
          }
          break;
        default:
          titleData['type'] = route.includes('campaignDetail') ? 'campaign' : 'proposal';
          this.setContextualHistoryParams(titleData);
          break;
      }
    } else {
      setTimeout(() => {
        this.getHistoryTabInfoBasedOnRoute(route);
      }, 300);
    }
  }

  getEntityBasedOnUrl() {
    switch (true) {
      case (this.activeUrl.includes('campaign')): return 'campaign';
      case (this.activeUrl.includes('lead')): return 'lead';
      case (this.activeUrl.includes('lineitem')): return 'lineitem';
      case (this.activeUrl.includes('proposal')): return 'proposal';
      case (this.activeUrl.includes('advertiser')): return 'advertiser';
      case (this.activeUrl.includes('brand')): return 'brand';
      case (this.activeUrl.includes('agency')): return 'agency';
      case (this.activeUrl.includes('goal')): return 'goal';
      default: return 'lead';
    }

  }
  
  assignTab(tab: any) {
    this.tab = tab.name;
    this.mainTab = tab.name;
    if (tab.name == 'pushHistory') {
      this.fromHistoryGlobal = false;
    }
    if (tab.meta && tab.meta.hasOwnProperty('enableSearch')) {
      this.enableSearch.emit(tab.meta['enableSearch']);
    } else {
      this.enableSearch.emit(false);
    }
  }

  showDetailData(event) {
    this.fromHistoryGlobal = true;
    this.tabs = [];
    this.tab = '';
    this.currentHistoryTab = 'contextualHistoryTab';
    event['globalName'] = 'Change History';
    event['disablePane'] = true;
    this.globalName = event.globalName;
    this.detailData.emit(event);
    this.disablePane = false;
    this.detailsData = event;  
    this.isShowDetailData = true;
    this.getTabData(event.tab);
    this.isGlobal = false;
  }
}
