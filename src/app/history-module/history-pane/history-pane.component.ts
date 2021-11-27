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
                let data = {};
                this.dataShare.getStickyHeaderTitle().subscribe(result => {
                  if (result && result['data'] && result['data']['name'] && result['data']['id']) {
                    data['name'] = result['data']['name'];
                    data['id'] = result['data']['id'];
                    data['isShowDetailsData'] = true;
                  }
                  if(data && data.hasOwnProperty('id') && data.hasOwnProperty('name')) {
                         this.goToContextualHistoryTab(data);
                  }
                });
              }
            });
          }
        });
      }
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => console.log(params));
  }

  goToContextualHistoryTab(event) {
    if (event && event['isShowDetailsData']) {
      this.isShowDetailData = this.isSwitchTocontextualTab = true;
      this.isSwitchToDebugLogTab = false;
      this.detailsData = event;
    }
  }

  goToErrorLogTab(event) {
    if (event && event['isShowErrorLogData']) {
      this.isShowDetailData = this.isSwitchTocontextualTab = true;
      this.isSwitchToDebugLogTab = false;
      this.detailsData = event;
    }
  }

  closeNav() {
    this.historyDataShare.toggleHistoryPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }
}
