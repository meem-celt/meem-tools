import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HistoryUtilsService } from 'src/app/common-side-pane/history-side-pane/history-service/history-utils/history-utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
@Component({
  selector: 'app-global-push-history',
  templateUrl: './global-push-history.component.html',
  styleUrls: ['./global-push-history.component.scss']
})
export class GlobalPushHistoryComponent implements OnInit, AfterViewInit {
  
  @Output() public contextualHistoryEvent = new EventEmitter<{}>();
  @Input() id: any;
  @Input() historyData: any;
  gloabalPushHistoryData = [];
  loaded = false;
  scrollLoader = false;
  startHistory = 0;
  showHistoryId: number;
  isNavigationLink = false;
  globalHisTabRouteArr = [];
  params = {
    'start': 0
  }

 
  constructor(private api: ApiService,
    private router: Router,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService,
    private historyUtils: HistoryUtilsService) {
      this.pageConfig.getPageComponentActions().subscribe(result => {
          this.historyUtils.getPushHistoryParams(result,this.params);
      });
  }

  ngOnInit(): void { 
    
  }

  ngAfterViewInit() {
    this.pageConfig.getPageComponentActions().subscribe(result => {
      const globalHisIndex = result.findIndex(el => el.name.includes("globalHistoryTabs"));
      this.globalHisTabRouteArr = globalHisIndex > -1 ? (result[globalHisIndex].name.split('=')[1]).split(",") : [];
      if (this.globalHisTabRouteArr && this.globalHisTabRouteArr.length > 0) {
        let isRouteFound = false;
        this.globalHisTabRouteArr.forEach(route => {
          if (this.router.url.includes(route)) {
            isRouteFound = true;
            this.getHistoryTabInfoBasedOnRoute(route);
          }
        });
        if (!isRouteFound) {
          this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
          if(this.historyData){
            (this.historyData['type'] == 'lead') ? (this.params['lead_id'] = this.id) : (this.historyData['type'] == 'LineItem' ? this.params['lineitem_id'] = this.id : '')
          }
          this.getGlobalHistoryData();
        }
      } else {
          this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
          this.getGlobalHistoryData();
      }
    });
  }

  onClick(id, name, type, data) {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': id, 'name': name, 'type': type === 'Order' ? 'campaign' : type, 'globalName': 'Push History', 'data': data });
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('global-history-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {  
      this.params['start'] = this.startHistory;
      this.getGlobalHistoryData();
    }
  }

  getGlobalHistoryData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      this.api.getGlobalPushHistory(this.api.toQueryParams(this.params)).subscribe(result => {
        if (result && result.results && result.results.length > 0) {
          this.gloabalPushHistoryData = this.gloabalPushHistoryData.concat(result.results);
          this.startHistory += result.results.length;
        } else {
          this.startHistory = null;
        }
        this.loaded = true;
        this.dataShare.setLoaderState({ loading: false, loaderPosition: 80 });
        this.scrollLoader = false;
      }, err => {
        this.scrollLoader = false;
        this.loaded = true;
        this.dataShare.setLoaderState({ loading: false, loaderPosition: 80 });
      });
    }
  }

  getHistoryTabInfoBasedOnRoute(route) {
    let titleData = this.historyUtils.getTitledataFromStickyHeader();
    if (this.historyData && this.historyData['type']) {
      (this.historyData['type'] == 'lead') ? (this.params['lead_id'] = this.id) : (this.historyData['type'] == 'LineItem' ? this.params['lineitem_id'] = this.id : '')
      this.getGlobalHistoryData();
    } else if (titleData && Object.keys(titleData).length > 0) {
      if (titleData) {
        switch (route) {
          case ('leadDetail'):
            if (titleData && titleData['id']) {
              this.params['lead_id'] = this.id ? this.id : titleData['id'];
            }
            break;

          case ('lineItemDetail'):
            if (titleData && titleData['id']) {
              this.params['lineitem_id'] = titleData['id'];
            }
            break;
        }
        this.getGlobalHistoryData();
      }
    } else {
      setTimeout(() => {
        this.getHistoryTabInfoBasedOnRoute(route);
      }, 300);
    }
  }

}
