import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-contextual-level-push-history',
  templateUrl: './contextual-level-push-history.component.html',
  styleUrls: ['./contextual-level-push-history.component.scss']
})
export class ContextualLevelPushHistoryComponent implements OnInit {
  @Input() id: any;
  @Input() name: string;
  @Input() type: string;
  @Output() public switchToDebulgLogEvent = new EventEmitter<{}>();
  loaded = false;
  accordianLoaded = {};
  contextualLevelHistoryData;
  isHistoryStateOpen = {};
  searchTextDict = {};
  searchInputDict = {};
  searchShowable: boolean = true;
  campaignData;
  filters = {};
  uiElement = 'contextualHistory';
  startHistory = 0;
  params = {
    'limit': 5,
    'fields': "id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status,report_meta",
    'start': 0
  }
  tab=1;
  scrollLoader = false;
  private subject: Subject<any> = new Subject();
  constructor() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      if (searchTextValue && searchTextValue['text'] && searchTextValue['text'].target) {
        this.searchTextDict[searchTextValue['index']] = searchTextValue['text'].target.value;
      }
    });
    for (let i = 0; i < 5; i++) {
      this.searchInputDict[i] = false;
      this.accordianLoaded[i] = false;
      this.searchTextDict[i] = '';
      if (i === 0) {
        this.isHistoryStateOpen[i] = true;
      } else {
        this.isHistoryStateOpen[i] = false;
      }
    }
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.loaded = true;
      this.contextualLevelHistoryData = {
        id: this.id,
        name: this.name,
        type: this.type,
        trackerData: [
          { "name": "DFP Tracker", "value": "124365467", "formatting": "" },
          { "name": "Invidi Tacker", "value": "435645", "formatting": "" },
          { "name": "Campaign Analyst", "value": "Akhil", "formatting": "" }
        ],
        "pushHistoryData": [ ]
      }
      for(let i=0; i< 5 ; i++) {
       let x =  {
          "server":  i%2 === 0 ? "DFP" : 'INVIDI',
          "id": 1345435,
          "name": "Campaign_dummy_main_46",
          "totalEntity": 4,
          "lastUpdateBy":  i%2 === 0 ? "Akhil" : "Sachin",
          "modified_date": "2021-11-18T09:18:18.483450Z",
          "failed": 2,
          "entityData": [
            {
            "type": "goal",
            "name": "Goal 1",
            "status": "Success",
            "message": " ",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "id": 456879
          },
          {
            "type": "proposal-line-item",
            "name": "Proposal line item 785357867",
            "status": "Fail",
            "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "id": 456879
          },
          {
            "type": "goal",
            "name": "goal4557689687978687",
            "status": "Fail",
            "message": "Inventory targeting is missing",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "id": 456879
          },
          {
            "type": "goal",
            "name": "Goal 234254",
            "status": "Success",
            "message": " ",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "id": 456879
          }
        ]
      }
      this.contextualLevelHistoryData['pushHistoryData'].push(x);
    }
    }, 2000);
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isHistoryStateOpen[i] = isOpen;
    if(isOpen) {
      this.accordianLoaded[i] = true;
      setTimeout(() => {
         this.accordianLoaded[i] = false;
      },200);
    }
  }

  onKeyUp(searchTextValue, index) {
    this.subject.next({ text: searchTextValue, index: index });
  }

  getFilterData(event, index?) {
    if(this.filters && Object.keys(this.filters).length > 0) {
      this.contextualLevelHistoryData['pushHistoryData'][index]['entityData'] = [ {
        "type": "goal",
        "name": "Goal 1",
        "status": "Success",
        "message": " ",
        "modified_date": "2021-11-18T09:18:18.483450Z",
        "id": 456879
      },
      {
        "type": "proposal-line-item",
        "name": "Proposal line item 785357867",
        "status": "Fail",
        "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
        "modified_date": "2021-11-18T09:18:18.483450Z",
        "id": 456879
      }];
    } else {
      this.contextualLevelHistoryData['pushHistoryData'][index]['entityData'] = [   {
        "type": "goal",
        "name": "Goal 1",
        "status": "Success",
        "message": " ",
        "modified_date": "2021-11-18T09:18:18.483450Z",
        "id": 456879
      },
      {
        "type": "proposal-line-item",
        "name": "Proposal line item 785357867",
        "status": "Fail",
        "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
        "modified_date": "2021-11-18T09:18:18.483450Z",
        "id": 456879
      },
      {
        "type": "goal",
        "name": "goal4557689687978687",
        "status": "Fail",
        "message": "Inventory targeting is missing",
        "modified_date": "2021-11-18T09:18:18.483450Z",
        "id": 456879
      },
      {
        "type": "goal",
        "name": "Goal 234254",
        "status": "Success",
        "message": " ",
        "modified_date": "2021-11-18T09:18:18.483450Z",
        "id": 456879
      }];
    }
  }

  goToDebugLog(data) {
    this.switchToDebulgLogEvent.emit({ 'isOpened': true, 'debugLogData': data, 'name': this.contextualLevelHistoryData.name, 'id': this.id, 'type': this.contextualLevelHistoryData.type });
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('contextual-history-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight + 1 === (obj.scrollHeight - obj.offsetHeight) || objScrollHeight === (obj.scrollHeight - obj.offsetHeight)) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      if(!this.scrollLoader)
      this.getContextualHistoryData();
    }
  }

  getContextualHistoryData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      let result = []
      // this.api.getReportsJob('report_history', this.params).subscribe(result => {
      setTimeout(() => {
        for (let i = 0; i < 5; i++) {
          let x =  {
            "server":  i%2 === 0 ? "DFP" : 'INVIDI',
            "id": 1345435,
            "name": "Campaign_dummy_main_46",
            "totalEntity": 4,
            "lastUpdateBy":  i%2 === 0 ? "Akhil" : "Sachin",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "failed": 2,
            "entityData": [
              {
              "type": "goal",
              "name": "Goal 1",
              "status": "Success",
              "message": " ",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "proposal-line-item",
              "name": "Proposal line item 785357867",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "goal",
              "name": "goal4557689687978687",
              "status": "Fail",
              "message": "Inventory targeting is missing",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "goal",
              "name": "Goal 234254",
              "status": "Success",
              "message": " ",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            }
          ]
        }
           result.push(x);
        }
        if (result.length > 0) {
          this.contextualLevelHistoryData['pushHistoryData'] = this.contextualLevelHistoryData['pushHistoryData'].concat(result);
          this.startHistory += 5;
          
          for (let i = this.startHistory ; i < this.startHistory + 10; i++) {
            this.searchInputDict[i] = false;
            this.accordianLoaded[i] = false;
            this.searchTextDict[i] = '';
            this.isHistoryStateOpen[i] = false;
          }
          let params = {
            'limit': 5,
            'fields': "id,name,alias,start_date,end_date,time_updated,author,share_with,is_global_report,report_status,report_meta",
            'start': 0
          }
        }
        this.scrollLoader = false;
        if (this.startHistory === 20) {
          this.startHistory = null;
        }
      }, 1000);
    }
  }

}
