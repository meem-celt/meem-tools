import { AfterViewInit, Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HistoryUtilsService } from 'src/app/history-module/history-service/history-utils/history-utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
@Component({
  selector: 'app-global-push-history',
  templateUrl: './global-push-history.component.html',
  styleUrls: ['./global-push-history.component.scss']
})
export class GlobalPushHistoryComponent implements OnInit, AfterViewInit {
  gloabalPushHistoryData = [];
  loaded = false;
  scrollLoader = false;
  @Output() public contextualHistoryEvent = new EventEmitter<{}>();
  startHistory = 0;
  showHistoryId: number;
  isNavigationLink = false;
  globalHisTabRouteArr = [];
  params = {
    'campaign_content_type': 388,
    'proposal_content_type': 437,
    'limit': 15,
    'start': 0
  }
  constructor(private api: ApiService,
    private router: Router,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService,
    private historyUtils: HistoryUtilsService) {
  }

  ngOnInit(): void { }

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
          this.getGloabalHistoryData();
        }
      } else {
        this.getGloabalHistoryData();
      }
    });
  }

  onClick(id, name, type) {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': id, 'name': name, 'type': type === 'Order' ? 'campaign' : type });
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('global-history-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight + 1 === (obj.scrollHeight - obj.offsetHeight) || objScrollHeight === (obj.scrollHeight - obj.offsetHeight)) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      this.getGloabalHistoryData();
    }
  }

  getGloabalHistoryData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      this.api.getGlobalPushHistory(this.api.toQueryParams(this.params)).subscribe(result => {
        if (result && result.results && result.results.length > 0) {
          this.gloabalPushHistoryData = this.gloabalPushHistoryData.concat(result.results);
          this.startHistory += 15;
        } else {
          this.startHistory = null;
        }
        this.loaded = true;
        this.scrollLoader = false;
      }, err => {
        this.scrollLoader = false;
        this.loaded = true;
      });
    }
  }

  getCampaignOrProposalByLead(type, params?) {
    switch (type) {
      case ('campaign'):
        const valueCampaign = async () => await this.historyUtils.getCampainsByLead('', params);
        valueCampaign().then(data => {
          if (data) {
            let ids = (data.map(el => el.id)).join();
            this.params['campaign_id'] = ids;
            this.getGloabalHistoryData();
          }
        });
        break;

      case ('proposal'):
        const valueProposal = async () => await this.historyUtils.getProposalsByLead('', params);
        valueProposal().then(data => {
          if (data) {
            let ids = (data.map(el => el.id)).join();
            this.params['proposal_id'] = ids;
            this.getGloabalHistoryData();
          }
        });
        break;
    }

  }

  getHistoryTabInfoBasedOnRoute(route) {
    let titleData = this.historyUtils.getTitledataFromStickyHeader();
    if(titleData && Object.keys(titleData).length > 0) {
      let params = {};
      if (titleData) {
        switch (route) {
          case ('leadDetail'):
            if (titleData['leadType'] && titleData['leadType'].name) {
              const leadType = titleData['leadType'].name;
              params['lead'] = titleData['id'];
              params['fields'] = 'id';
              if (leadType !== 'Preferred Deal' && leadType !== 'Programmatic Guaranteed') {
                this.getCampaignOrProposalByLead('campaign', params);
              } else {
                this.getCampaignOrProposalByLead('proposal', params);
              }
            }
            break;
  
          case ('lineItemDetail'):
            if (titleData && titleData['lead'] && titleData['lead']['id']
              && titleData['lead']['leadType'] && titleData['lead']['leadType'].name) {
              const leadType = titleData['lead']['leadType'].name;
              params['lead'] = titleData['lead']['id'];
              params['fields'] = 'id';
              if (leadType !== 'Private Deal') {
                this.getCampaignOrProposalByLead('campaign', params);
              } else {
                this.getCampaignOrProposalByLead('proposal', params);
              }
            }
            break;
          default:
            this.getGloabalHistoryData();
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
