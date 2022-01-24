import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { HistoryUtilsService } from 'src/app/common-side-pane/history-side-pane/history-service/history-utils/history-utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-global-view',
  templateUrl: './global-view.component.html',
  styleUrls: ['./global-view.component.scss']
})
export class GlobalViewComponent implements OnInit {
  @Input() buttonConfig: any;
  gloabalData = [];
  loaded = false;
  scrollLoader = false;
  @Output() public detailData = new EventEmitter<{}>();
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
    private historyUtils: HistoryUtilsService) { }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
    this.getGlobalData();
  }

  onClick(id, name, type) {
    this.detailData.emit({'globalName':'Change History', 'isOpened': 'true', 'id': id, 'name': name, 'type': type === 'Order' ? 'campaign' : type, 'tab':this.buttonConfig.meta['detailTab'] });
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('global-history-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {  
      this.params['start'] = this.startHistory;
      this.getGlobalData();
    }
  }

  getGlobalData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      this.api.getGlobalPushHistory(this.api.toQueryParams(this.params)).subscribe(result => {
        if (result && result.results && result.results.length > 0) {
          this.gloabalData = this.gloabalData.concat(result.results);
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
    if (titleData && Object.keys(titleData).length > 0) {
      if (titleData) {
        switch (route) {
          case ('leadDetail'):
            if (titleData && titleData['id']) {
              this.params['lead_id'] = titleData['id'];
              this.getGlobalData();
            }
            break;

          case ('lineItemDetail'):
            if (titleData && titleData['id']) {
              this.params['lineitem_id'] = titleData['id'];
              this.getGlobalData();
            }
            break;
          default:
            this.getGlobalData();
            break;
        }
      }
    } else {
      setTimeout(() => {
        this.getHistoryTabInfoBasedOnRoute(route);
      }, 300);
    }
  }
}
