import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { HistoryUtilsService } from '../history-service/history-utils/history-utils.service';

@Component({
  selector: 'app-history-pane',
  templateUrl: './history-pane.component.html',
  styleUrls: ['./history-pane.component.scss']
})
export class HistoryPaneComponent implements OnInit {
  tab = 'pushHistoryTab';
  isShowDetailData = false;
  detailsData;
  contextualHisTabRouteArr = [];
  currentHistoryTab;
  loaded = false;
  constructor(private router: Router,
    private route: ActivatedRoute,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService,
    private historyUtils: HistoryUtilsService) {
    this.dataShare.getHistoryPane().subscribe(res => {
      if (res && res['isOpened']) {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const contextualHisIndex = result.findIndex(el => el.name.includes("contextualHistoryTabs"));
          this.contextualHisTabRouteArr = contextualHisIndex > -1 ? (result[contextualHisIndex].name.split('=')[1]).split(",") : [];
          if (this.contextualHisTabRouteArr && this.contextualHisTabRouteArr.length > 0) {
            let isRouteFound = false;
            this.contextualHisTabRouteArr.forEach(route => {
              if (this.router.url.includes(route)) {
                isRouteFound = true;
                this.getHistoryTabInfoBasedOnRoute(route);
              }
            });
            if (!isRouteFound) {
              this.switchBetweenHistoryTabs('globalHistoryTab');
            }
          } else {
            this.switchBetweenHistoryTabs('globalHistoryTab');
          }
        });
      }
    });
  }

  ngOnInit(): void { }

  switchBetweenHistoryTabs(tab, event?) {
    this.currentHistoryTab = tab;
    switch (tab) {
      case ('globalHistoryTab'):
        this.loaded = true;
        break;

      case ('contextualHistoryTab'):
      case ('debugLogTab'):
        this.detailsData = event;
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
    let paramsData = { 'id': titleData['id'], 'name': titleData['name'], 'isShowDetailsData': true, 'type': titleData['type'] };
    if (paramsData && paramsData['id'] && paramsData['name']) {
      this.currentHistoryTab = 'contextualHistoryTab';
      this.isShowDetailData = true;
      this.loaded = true;
      this.switchBetweenHistoryTabs('contextualHistoryTab', paramsData);
    }
  }

  getHistoryTabInfoBasedOnRoute(route) {
    let titleData = this.historyUtils.getTitledataFromStickyHeader();
    if (titleData && Object.keys(titleData).length > 0) {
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
    } else {
      setTimeout(() => {
        this.getHistoryTabInfoBasedOnRoute(route);
      }, 300);
    }
  }

  closeNav() {
    this.dataShare.toggleHistoryPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }
}
