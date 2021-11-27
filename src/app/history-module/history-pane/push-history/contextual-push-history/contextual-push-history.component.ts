import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';

@Component({
  selector: 'app-contextual-push-history',
  templateUrl: './contextual-push-history.component.html',
  styleUrls: ['./contextual-push-history.component.scss']
})
export class ContextualPushHistoryComponent implements OnInit {
  @Input() id: any;
  @Input() name: string;
  @Output() public switchToDebulgLogEvent = new EventEmitter<{}>();
  loaded = false;
  contextualHistoryData;
  isHistoryStateOpen = {};
  searchTextDict = {};
  searchInputDict = {};
  searchShowable: boolean = true;
  campaignData;
  filters = {};
  uiElement = 'contextualHistory';
  private subject: Subject<any> = new Subject();
  constructor() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      if (searchTextValue) {
        this.searchTextDict[searchTextValue['index']] = searchTextValue['text'].target.value;
      }
    });
    for (let i = 0; i < 3; i++) {
      this.searchInputDict[i] = false;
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
      this.contextualHistoryData = {
        id: 12124323,
        name: this.name,
        type: 'campaign',
        trackerData: [
          { "name": "DFP Tracker", "value": "124365467", "formatting": "" },
          { "name": "Invidi Tacker", "value": "435645", "formatting": "" },
          { "name": "Campaign Analyst", "value": "Akhil", "formatting": "" }
        ],
        "pushHistoryData": [
          {
            "server": "DFP",
            "id": 23422213,
            "name": "Campaign_dummy_main_46",
            "totalEntity": 10,
            "lastUpdateBy": "Akhil",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "failed": 2,
            "entityData": [{
              "type": "goal",
              "name": "Goal 1",
              "status": "Success",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "proposal-line-item",
              "name": "Proposal line item 13576785357867",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "goal",
              "name": "goal4557689687978687",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            }]
          },
          {
            "server": "DFP",
            "id": 23422213,
            "name": "Campaign_dummy_main_46",
            "totalEntity": 10,
            "lastUpdateBy": "Akhil",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "failed": 2,
            "entityData": [{
              "type": "goal",
              "name": "Goal 1",
              "status": "Success",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "proposal-line-item",
              "name": "Proposal line item 13576785357867",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "goal",
              "name": "goal4557689687978687",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            }]
          },
          {
            "server": "DFP",
            "id": 23422213,
            "name": "Campaign_dummy_main_46",
            "totalEntity": 10,
            "lastUpdateBy": "Akhil",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "failed": 2,
            "entityData": [{
              "type": "goal",
              "name": "Goal 1",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "goal",
              "name": "Goal 1",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            },
            {
              "type": "goal",
              "name": "Gtfhbvhhhhhhhhhhhhhhhhhhhhhhhhhhhl 1",
              "status": "Fail",
              "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
              "modified_date": "2021-11-18T09:18:18.483450Z",
              "id": 456879
            }]
          },
          {
            "server": "DFP",
            "id": 23422213,
            "name": "Campaign_dummy_main_46",
            "totalEntity": 10,
            "lastUpdateBy": "Akhil",
            "modified_date": "2021-11-18T09:18:18.483450Z",
            "failed": 2,
            "entityData": []
          }
        ]
      }
      this.contextualHistoryData['pushHistoryData'].forEach(element => {
        ReconReportsTimeConversion.getTimeDifference(element, element['modified_date']);
        if (element && element['entityData']) {
          element['entityData'].forEach(el => {
            ReconReportsTimeConversion.getTimeDifference(el, el['modified_date']);
          });
        }
      });
    }, 2000);
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isHistoryStateOpen[i] = isOpen;
  }

  onKeyUp(searchTextValue, index) {
    this.subject.next({ text: searchTextValue, index: index });
  }

  getFilterData(event, index?) {
    //console.log(this.filters);
    this.contextualHistoryData['pushHistoryData'][index]['entityData'] = [{
      "type": "goal",
      "name": "Gtfhbvhhhhhhhhhhhhhhhhhhhhhhhhhhhl 1",
      "status": "Fail",
      "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
      "modified_date": "2021-11-18T09:18:18.483450Z",
      "id": 456879
    }];
  }

  goToDebugLog(data) {
    this.switchToDebulgLogEvent.emit({ 'isOpened': true, 'debugLogData': data, 'name': this.contextualHistoryData.name, 'id': this.id });
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

}