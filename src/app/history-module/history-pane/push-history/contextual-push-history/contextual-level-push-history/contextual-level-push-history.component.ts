import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { FilterPipe } from 'src/app/_pipes/filter/filter.pipe';
import { ApiService } from 'src/app/_services/api.service';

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
    'start': 0
  }
  tab=1;
  scrollLoader = false;
  private subject: Subject<any> = new Subject();
  constructor(private api: ApiService, private textFilter: FilterPipe) {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      if (searchTextValue && searchTextValue['text'] && searchTextValue['text'].target) {
        this.searchTextDict[searchTextValue['index']] = searchTextValue['text'].target.value;
      }
    });
  }

  ngOnInit(): void {
    this.getContextualHistoryData();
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

  // getFilterData(event, index?) {
  //   if(this.filters && Object.keys(this.filters).length > 0) {
  //     this.contextualLevelHistoryData['pushHistoryData'][index]['entityData'] = [ {
  //       "type": "goal",
  //       "name": "Goal 1",
  //       "status": "Success",
  //       "message": " ",
  //       "modified_date": "2021-11-18T09:18:18.483450Z",
  //       "id": 456879
  //     },
  //     {
  //       "type": "proposal-line-item",
  //       "name": "Proposal line item 785357867",
  //       "status": "Fail",
  //       "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
  //       "modified_date": "2021-11-18T09:18:18.483450Z",
  //       "id": 456879
  //     }];
  //   } else {
  //     this.contextualLevelHistoryData['pushHistoryData'][index]['entityData'] = [   {
  //       "type": "goal",
  //       "name": "Goal 1",
  //       "status": "Success",
  //       "message": " ",
  //       "modified_date": "2021-11-18T09:18:18.483450Z",
  //       "id": 456879
  //     },
  //     {
  //       "type": "proposal-line-item",
  //       "name": "Proposal line item 785357867",
  //       "status": "Fail",
  //       "message": "A very very looooooooooooooooooooooooooooooooooooooooooooong reason",
  //       "modified_date": "2021-11-18T09:18:18.483450Z",
  //       "id": 456879
  //     },
  //     {
  //       "type": "goal",
  //       "name": "goal4557689687978687",
  //       "status": "Fail",
  //       "message": "Inventory targeting is missing",
  //       "modified_date": "2021-11-18T09:18:18.483450Z",
  //       "id": 456879
  //     },
  //     {
  //       "type": "goal",
  //       "name": "Goal 234254",
  //       "status": "Success",
  //       "message": " ",
  //       "modified_date": "2021-11-18T09:18:18.483450Z",
  //       "id": 456879
  //     }];
  //   }
  // }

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
      this.params['object_id'] = this.id;
      this.params['content_type'] =  this.type === 'campaign' || this.type === 'Order'? 388 : 437;
      this.api.getContextualPushHistory(this.api.toQueryParams(this.params)).subscribe(result => {
         if(result && result.push_history_data) {
              this.contextualLevelHistoryData = result;
              for (let i = 0; i < this.contextualLevelHistoryData.push_history_data.length; i++) {
                this.searchInputDict[i] = false;
                this.accordianLoaded[i] = false;
                this.searchTextDict[i] = '';
                if (i === 0) {
                  this.isHistoryStateOpen[i] = true;
                } else {
                  this.isHistoryStateOpen[i] = false;
                }
              }
              if(result && result.push_history_data && result.push_history_data.length > 0) {
                this.startHistory += result.push_history_data.length;
              } else {
                this.startHistory = null;
              }
         }
        this.loaded = true;
        this.scrollLoader = false;
      }, err => {
        this.scrollLoader = false;
        this.loaded = true;
      });
    }
  }

  filterSearchTextData($event, index) {
    if($event) {
      let filterSearchData = this.textFilter.transform(this.contextualLevelHistoryData.push_history_data[index].entity_data, $event);
      this.contextualLevelHistoryData.push_history_data[index].entity_data = filterSearchData[0] !== -1 ? filterSearchData : [];
    } else {
      console.log($event)
    }
  }

  getFilterData(filters, index) {
    if(filters) {
      console.log(filters)
    }
  }

}
