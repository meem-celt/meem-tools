import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { HistoryDatashareService } from 'src/app/history-module/history-service/history-datashare.service';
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
  entityDataDict = {};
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
  constructor(private api: ApiService, private textFilter: FilterPipe, private historyDataShare: HistoryDatashareService) {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      if (searchTextValue && searchTextValue['text'] && searchTextValue['text'].target) {
        this.searchTextDict[searchTextValue['index']] = searchTextValue['text'].target.value;
      }
    });

    this.historyDataShare.getDebugLog().subscribe(res => {
      if (res && res['isOpened'] && this.contextualLevelHistoryData) {
        this.switchToDebulgLogEvent.emit({ 'isOpened': true, 'debugLogData': res['data'], 'name': this.contextualLevelHistoryData.entityName, 'id': this.contextualLevelHistoryData.object_id, 'type': this.contextualLevelHistoryData.entityType });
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
      },500);
    }
  }

  onKeyUp(searchTextValue, index) {
    this.subject.next({ text: searchTextValue, index: index });
  }

  // getFilterData(event, index?) {
  //   if(this.filters && Object.keys(this.filters).length > 0) {
  //}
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
    if ((objScrollHeight + 1 === (obj.scrollHeight - obj.offsetHeight) || objScrollHeight === (obj.scrollHeight - obj.offsetHeight)
      || objScrollHeight - 1 === (obj.scrollHeight - obj.offsetHeight)) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      if(!this.scrollLoader)
      this.getContextualHistoryData();
    }
  }

  getContextualHistoryData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      this.params['object_id'] = this.id;
      this.params['content_type'] = this.type === 'campaign' || this.type === 'Order' ? 388 : 437;
      this.api.getContextualPushHistory(this.api.toQueryParams(this.params)).subscribe(result => {
        if (result && result.push_history_data) {
          if (this.startHistory === 0) {
            this.contextualLevelHistoryData = result;
          } else {
            this.contextualLevelHistoryData.push_history_data = this.contextualLevelHistoryData.push_history_data.concat(result.push_history_data);
          }

          for (let i = this.startHistory; i < this.contextualLevelHistoryData.push_history_data.length; i++) {
            this.searchInputDict[i] = false;
            this.accordianLoaded[i] = false;
            this.isHistoryStateOpen[i] = false;
            this.searchTextDict[i] = '';
            this.entityDataDict[i] = this.contextualLevelHistoryData.push_history_data[i].entity_data;
            setTimeout(res => {
              this.isHistoryStateOpen[0] = true;
            },500);
          }
          if (result && result.push_history_data && result.push_history_data.length > 0) {
            this.startHistory += result.push_history_data.length;
          } else {
            this.startHistory = null;
          }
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

  filterSearchTextData($event, index) {
      let filterSearchData = this.textFilter.transform(this.entityDataDict[index], $event);
      this.contextualLevelHistoryData.push_history_data[index].entity_data = filterSearchData[0] !== -1 ? filterSearchData : [];
    // this.params['search'] = $event;
    // this.params['start'] = 0;
    // this.api.getContextualPushHistory(this.api.toQueryParams(this.params)).subscribe(result => {
    //   if (result && result.push_history_data && result.push_history_data[index] && result.push_history_data[index].entity_data
    //     && this.contextualLevelHistoryData && this.contextualLevelHistoryData.push_history_data && this.contextualLevelHistoryData.push_history_data[index]
    //     && this.contextualLevelHistoryData.push_history_data[index].entity_data) {
    //     this.contextualLevelHistoryData.push_history_data[index].entity_data = result.push_history_data[index].entity_data;
    //   }
    // });
  }

  getFilterData(filters, index) {
    if(filters) {
   //   console.log(filters)
    }
  }

}
