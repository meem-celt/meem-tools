import { AfterViewInit, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { HistoryDatashareService } from 'src/app/history-module/history-service/history-datashare.service';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';

@Component({
  selector: 'app-global-push-history',
  templateUrl: './global-push-history.component.html',
  styleUrls: ['./global-push-history.component.scss']
})
export class GlobalPushHistoryComponent implements OnInit,AfterViewInit {
  gloabalPushHistoryData = [];
  loaded = false;
  @Output() public contextualHistoryEvent = new EventEmitter<{}>();
  constructor(private historyDatashareService: HistoryDatashareService,
    private router: Router) { }

  ngOnInit(): void {
    this.gloabalPushHistoryData = [{
      "type": "campaign",
      "id": 23422213,
      "name": "Campaign_dummy_main_1",
      "totalEntity": 10,
      "lastUpdateBy": "Akhil",
      "modified_date": "2021-11-18T09:18:18.483450Z"
    },
    {
      "type": "proposal",
      "id": 23422213,
      "name": "Proposal_dummy_main_1",
      "totalEntity": 10,
      "lastUpdateBy": "Sachin",
      "modified_date": "2021-11-04T12:27:30.220085Z"
    }];
  }

  ngAfterViewInit() {
    let x = {
      "type": "campaign",
      "id": 23422213,
      "name": "Campaign_dummy_main_46",
      "totalEntity": 10,
      "lastUpdateBy": "Akhil",
      "modified_date": "2021-11-18T09:18:18.483450Z"
    };
    for (let i = 0; i <= 20; i++) {
      this.gloabalPushHistoryData.push(x);
    }
    this.gloabalPushHistoryData.map(report => {
      report = ReconReportsTimeConversion.getTimeDifference(report, report['modified_date']);
    });
    setTimeout(() => {
      this.loaded = true;
    }, 2000);
  }

  onClick(id, name) {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': id, 'name': name });
    // this.historyDatashareService.toggleHistoryPane({ 'isOpened': false, 'activeURL': this.router.url });
    // this.historyDatashareService.toggleContextualHistoryPane({
    //   'isOpened': true, 'activeURL': this.router.url,
    //   'id': id, 'name': name
    // });
  }
}
