import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { HistoryDatashareService } from '../history-service/history-datashare.service';

@Component({
  selector: 'app-history-pane',
  templateUrl: './history-pane.component.html',
  styleUrls: ['./history-pane.component.scss']
})
export class HistoryPaneComponent implements OnInit {
  tab = 1;
  isShowDetailData = false;
  isSwitchToDebugLogTab = false;
  isSwitchTocontextualTab = false;
  detailsData;
  contextualHisTabRouteArr = [];
  currentHistoryTab = 'globalHistoryTab';
  constructor(private historyDataShare: HistoryDatashareService,
    private router: Router,
    private route: ActivatedRoute,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService) {
    this.historyDataShare.getHistoryPane().subscribe(res => {
      if (res && res['isOpened']) {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const contextualHisIndex = result.findIndex(el => el.name.includes("contextualHistoryTabs"));
          this.contextualHisTabRouteArr = contextualHisIndex > -1 ? (result[contextualHisIndex].name.split('=')[1]).split(",") : [];
          if (this.contextualHisTabRouteArr && this.contextualHisTabRouteArr.length > 0) {
            this.contextualHisTabRouteArr.forEach(route => {
              if (this.router.url.includes(route)) {
                this.currentHistoryTab = 'contextualHistoryTab';
                this.isShowDetailData = true;
                this.getHistoryTabInfoBasedOnRoute(route);
              }
            });
          }
        });
      }
    });
  }

  ngOnInit(): void {}

  goToContextualHistoryTab(event) {
    if (event && event['isShowDetailsData']) {
      this.currentHistoryTab = 'contextualHistoryTab';
      this.detailsData = event;
      this.isShowDetailData = true;
    }
  }

  goToErrorLogTab(event) {
    if (event && event['isShowErrorLogData']) {
      this.currentHistoryTab = 'debugLogTab';
      this.detailsData = event;
      this.isShowDetailData = true;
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
    let paramsData = { 'id': titleData['id'], 'name': titleData['name'], 'isShowDetailsData': true , 'type' : titleData['type']};
    if (paramsData && paramsData['id'] && paramsData['name']) {
      this.goToContextualHistoryTab(paramsData);
    }
  }

  getHistoryTabInfoBasedOnRoute(route) {
    let titleData = this.getTitledataFromStickyHeader();
    if (titleData) {
      switch (route) {
        case ('goalDetail'):
          if (titleData && titleData['campaign']) {
            titleData['campaign']['type'] = 'campaign';
            this.setContextualHistoryParams(titleData['campaign']);
          }
          break;
        case ('proposalLineItemDetail'):
          if (titleData && titleData['proposal']) {
            titleData['proposal']['type'] = 'proposal';
            this.setContextualHistoryParams(titleData['proposal']);
          }
          break;
        default:
          titleData['type'] = route === 'campaignDetail' ? 'campaign' : 'proposal';
          this.setContextualHistoryParams(titleData);
          break;
      }
    }
  }

  closeNav() {
    this.historyDataShare.toggleHistoryPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }
}
