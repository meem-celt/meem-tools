import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { HistoryUtilsService } from 'src/app/common-side-pane/history-side-pane/history-service/history-utils/history-utils.service';
import { FilterPipe } from 'src/app/_pipes/filter/filter.pipe';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-contextual-level-push-history',
  templateUrl: './contextual-level-push-history.component.html',
  styleUrls: ['./contextual-level-push-history.component.scss']
})
export class ContextualLevelPushHistoryComponent implements OnInit {
  @Input() id: any;
  @Input() name: string;
  @Input() type: string;
  @Input() data: any;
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
    'start': 0
  }
  contextualParams = {};
  scrollLoader = false;
  private subject: Subject<any> = new Subject();
  constructor(private api: ApiService,
    private textFilter: FilterPipe,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService,
    private historyUtils: HistoryUtilsService) {
    this.pageConfig.getPageComponentActions().subscribe(result => {
       this.contextualParams = this.historyUtils.getPushHistoryParams(result, this.contextualParams, 'contextualPushHistory');
    });

    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      if (searchTextValue && searchTextValue['text'] && searchTextValue['text'].target) {
        this.searchTextDict[searchTextValue['index']] = searchTextValue['text'].target.value;
      }
    });

    this.dataShare.getDebugLog().subscribe(res => {
      if (res && res['isOpened'] && this.contextualLevelHistoryData) {
        this.switchToDebulgLogEvent.emit({ 'isOpened': true, 'debugLogData': res['data'], 'name': this.contextualLevelHistoryData.entityName, 'id': this.contextualLevelHistoryData.object_id, 'type': this.contextualLevelHistoryData.entityType ,'data':this.data });
      }
    });
  }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
    this.getContextualHistoryData();
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isHistoryStateOpen[i] = isOpen;
    if (isOpen) {
      this.accordianLoaded[i] = true;
      setTimeout(() => {
        this.accordianLoaded[i] = false;
      }, 500);
    } else {
      this.filterSearchTextData('', i)
      console.log(this.contextualLevelHistoryData.push_history_data[i].entity_data)
    }
  }

  onKeyUp(searchTextValue, index) {
    this.subject.next({ text: searchTextValue, index: index });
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
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {  
      this.params['start'] = this.startHistory;
      if (!this.scrollLoader)
        this.getContextualHistoryData();
    }
  }

  getContextualHistoryData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      if(this.type === 'campaign' || this.type === 'Order' || this.type.includes('proposal')){
        this.params['object_id'] = this.type.includes('proposal') ? ((this.data && this.data['proposal']) ? (this.data['proposal']['id'] ? this.data['proposal']['id'] : this.data['proposal']) : this.id) : this.id;
        this.params['content_type'] = this.type === 'campaign' || this.type === 'Order' ? this.contextualParams['campaign_content_type'] : this.contextualParams['proposal_content_type'];
        this.getPushHistory()
      } else if(this.type === 'goal'){
        if(this.data['campaign']){
          this.params['object_id'] = this.data['campaign']['id']?this.data['campaign']['id']:this.data['campaign'];
          this.params['content_type'] =  this.contextualParams['campaign_content_type'];
          this.getPushHistory()
        } else {
          this.stopLoading();
        }
      } else {
        this.stopLoading();
      }
    }
  }

  filterSearchTextData($event, index) {
    let filterSearchData = this.textFilter.transform(this.entityDataDict[index], $event);
    this.contextualLevelHistoryData.push_history_data[index].entity_data = filterSearchData[0] !== -1 ? filterSearchData : [];
  }

  getFilterData(filters, index) {
    if (filters && Object.keys(filters).length > 0) {
      //   console.log(filters)
    }
  }

  stopLoading() {
    this.scrollLoader = false;
    this.loaded = true;
    this.dataShare.setLoaderState({ loading: false });
    this.startHistory = null;
  }
  
  getPushHistory() {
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
          }, 500);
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
      this.dataShare.setLoaderState({ loading: false });
      this.scrollLoader = false;
    }, err => {
      this.stopLoading();
    });
  }
}

