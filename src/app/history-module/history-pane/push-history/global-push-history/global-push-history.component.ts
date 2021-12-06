import { AfterViewInit, Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { HistoryDatashareService } from 'src/app/history-module/history-service/history-datashare.service';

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
  params = {
    'limit': 15,
    'fields': "id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status,report_meta",
    'start': 0
  }
  constructor(private historyDatashareService: HistoryDatashareService,
    private router: Router) { }

  ngOnInit(): void {
    this.gloabalPushHistoryData = [{
      "type": "campaign",
      "id": 23422213,
      "name": "Campaign_dummy_main_1",
      "totalEntity": 5,
      "lastUpdateBy": "Akhil",
      "modified_date": "2021-11-18T09:18:18.483450Z"
    },
    {
      "type": "proposal",
      "id": 23422213,
      "name": "Proposal_dummy_main_1",
      "totalEntity": 5,
      "lastUpdateBy": "Sachin",
      "modified_date": "2021-11-04T12:27:30.220085Z"
    }];
  }

  ngAfterViewInit() {
    for (let i = 0; i < 13; i++) {
      let x = {
        "type": i%2 === 0 ? 'campaign' : 'proposal',
        "id": 23422213 + i,
        "name": i%2 === 0 ?  'Campaign_demo _' + i : 'Proposal_demo _' + i,
        "totalEntity": 10,
        "lastUpdateBy": i%2 === 0 ? 'Akhil' : 'Sachin',
        "modified_date": "2021-11-18T09:18:18.483450Z"
      };
      this.gloabalPushHistoryData.push(x);
    }
    setTimeout(() => {
      this.loaded = true;
    }, 2000);
  }

  onClick(id, name, type) {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': id, 'name': name, 'type' : type });
    // this.historyDatashareService.toggleHistoryPane({ 'isOpened': false, 'activeURL': this.router.url });
    // this.historyDatashareService.toggleContextualHistoryPane({
    //   'isOpened': true, 'activeURL': this.router.url,
    //   'id': id, 'name': name
    // });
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
      let result = []
      // this.api.getReportsJob('report_history', this.params).subscribe(result => {
      setTimeout(() => {
        for (let i = 0; i < 15; i++) {
          let x = {
            "type": i%2 === 0 ? 'campaign' : 'proposal',
            "id": 23422213 + this.startHistory + i,
            "name": i%2 === 0 ?  'Campaign_demo _' + this.startHistory + i : 'Proposal_demo _' + this.startHistory +i,
            "totalEntity": 10,
            "lastUpdateBy": i%2 === 0 ? 'Akhil' : 'Sachin',
            "modified_date": "2021-11-18T09:18:18.483450Z"
          };
          result.push(x);
        }
        if (result.length > 0) {
          this.gloabalPushHistoryData = this.gloabalPushHistoryData.concat(result);
          this.startHistory += 15;
          let params = {
            'limit': 15,
            'fields': "id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status,report_meta",
            'start': 0
          }
        }
        this.scrollLoader = false;
        if (this.startHistory === 60) {
          this.startHistory = null;
        }
      }, 1000);
    }
  }


}
