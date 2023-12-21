import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { FilterPipe } from 'src/app/_pipes/filter/filter.pipe';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-detail-view',
  templateUrl: './detail-view.component.html',
  styleUrls: ['./detail-view.component.scss']
})
export class DetailViewComponent {
  @Input() id: number;
  @Input() historyURL: any;
  @Input() detailsData: any;
  @Input() activeUrl: string;
  @Input() buttonConfig: any;
  @Input() tab: any;
  @Input() associationTab: string;
  @Input() expandSidePane: any;
  @Output() detailData = new EventEmitter<{}>();
  subject: Subject<any> = new Subject();
  data: any;
  historyLog: Array<any>;
  originalList: Array<any>;
  loaded: boolean = false;
  views = [];
  metaData: any;
  associationTabs = [];
  dropdownOptions = [];
  selectedOption: any;
  dashboardLarge = false;
  customClass = 'd-color sbh-12';
  selectedView: any;
  tempUrl: string;
  title:string;
  //search
  dataTableSearch = false;
  searchUrl: string;
  darkBackground = false;
  searchShowable: boolean = false;
  searchValue: string = '';
  searchFields: string = '';
  searchInput = false;
  //filter 
  filter: boolean = false;
  prevFilter: any = {};
  filteredData: any;
  public isExpanded: boolean = false;
  constructor(private service: ApiService,
    private textFilter: FilterPipe,
    private cdr: ChangeDetectorRef
  ) {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      if (searchTextValue == "") {
        this.searchUrl = this.selectedView.countEndPoint;
      } else {
        this.searchValue = searchTextValue;
        this.searchUrl = this.selectedView.meta['searchUrl'].replace("$str", this.searchValue).replace('$id', this.id);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
      this.loaded = false;
      if(!this.associationTab){
        this.associationTab = this.tab ? (this.tab['meta'] ? this.tab['meta']['associationTab'] : '') : '';
      }
      this.associationTab ? this.getTabData(this.associationTab) : '';
  }

  onValueChanges(e: any) {
    this.subject.next(e.target.value);
  }

  enableSearch(event: any) {
    this.searchShowable = event;
  }

  showDetailData(event: any) {
    this.searchShowable = false;
    this.detailData.emit(event);
  }

  getConcatenatedValues(arr: any[]) {
    return arr.map((ele)=> {return ele.name}).join(',');
  }
  
  checkForDate(val: string) {
    const validDate = new Date(val);
    if (validDate instanceof Date && !isNaN(validDate.getTime())) {
      return "date";
    } else {
      return "rawText";
    }
  }

getData(url: string) {
    this.service.getBaseURL(url).subscribe({
      next: result => {
        this.data = result;
        this.historyLog = [];
        this.data.map((item: any) => {
          if (Object.keys(item['diff']).length == 0) {
            let data = { ...item };
            if (item && item['change_reason']) {
              data['customClass'] = item['change_reason'] == "Approved" ? 'success-row' : (item['change_reason'] == "Submit for approvals" ? 'pending-row' : (item['change_reason'] == "Rejected" ? 'rejected-row' : ''))
            }
            this.historyLog.push(data);
          }
          if (item['change_reason'] === 'Created') {
            let data = {
              fields__field: item.change_reason,
              history_user: item?.username?.name,
              history_user_id: item?.user?.id,
              history_date: this.metaData?.["convertTimeZone"] ?  new Date(item?.modified_date).toLocaleString('en-US', {timeZone: this.metaData?.["timeZone"]}) : item?.modified_date,
              history_id: item.id,
              history_reason: item.change_reason
            };
            this.historyLog.push(data);
            return;
          }
          Object.entries(item['diff']).forEach(([key, value]) => {
            if (value != null) {
              let data: any, val: any = value;
              if (key === 'group') {
                if (isNaN(val) && this.checkForDate(val) === 'date') {
                  value = new DatePipe('en-US').transform(val, 'medium');
                }
                data = { fields__group: value, ...item };
              } else {
                data = {
                  fields__field: value?.['field'],
                  fields__content_name: value?.['content_name'] ? value?.['content_name'] : '-',
                  fields__content_id: value?.['content_id'] ? value?.['content_id'] : '',
                  fields__old__name: value['old'] ? (value['old']['name'] ? value['old']['name'] : (value['old'].length > 0 ? this.getConcatenatedValues(value['old']) : '-')) : '',
                  fields__new__name: value['new'] ? (value['new']['name'] ? value['new']['name'] : (value['new'].length > 0 ? this.getConcatenatedValues(value['new']) : '-')) : '',
                  history_user: item?.username?.name,
                  history_user_id: item?.user?.id,
                  history_date: this.metaData?.["convertTimeZone"] ?  new Date(item?.modified_date).toLocaleString('en-US', {timeZone: this.metaData?.["timeZone"]}) : item?.modified_date,
                  history_id: item.id,
                  history_reason: item?.change_reason,
                };
                if (data['history_reason'] && data['history_reason'] == "Uploaded") {
                  data['fields__field'] = data['fields__content_name'];
                  delete data['fields__new__name'];
                  delete data['fields__old__name'];
                }

                if (isNaN(data['fields__old__name']) && this.checkForDate(data['fields__old__name']) === 'date') {
                  data['fields__old__name'] = new DatePipe('en-US').transform(data['fields__old__name'], 'medium');
                }

                if (isNaN(data['fields__new__name']) && this.checkForDate(data['fields__new__name']) === 'date') {
                  data['fields__new__name'] = new DatePipe('en-US').transform(data['fields__new__name'], 'medium');
                }
              }
              // success-row  rejected-row  pending-row
              if (item && item['change_reason']) {
                data['customClass'] = item['change_reason'] == "Approved" ? 'success-row' : (item['change_reason'] == "Submit for approvals" ? 'pending-row' : (item['change_reason'] == "Rejected" ? 'rejected-row' : ''))
              }
              this.historyLog.push(data);
            }
          })
        });
        if (!this.filter) {
          this.originalList = this.historyLog;
        } else {
          this.filteredData = this.historyLog;
        }
        this.loaded = true;
        this.cdr.detectChanges();
      }, error: error => {
        this.loaded = true;
        this.cdr.detectChanges();
      }
    });
  }

  filterSearchTextData($event) {
    this.historyLog = !this.filter ? this.originalList : this.filteredData;
    if ($event == " " || !$event) {
      this.historyLog = !this.filter ? this.originalList : this.filteredData;
      this.dataTableSearch = false;
    } else {
      this.dataTableSearch = true;
      let filterSearchData = this.textFilter.transform(this.historyLog, $event);
      this.historyLog = filterSearchData[0] !== -1 ? filterSearchData : [];
    }
  }

  filterData(event) {
    if (!this.dataTableSearch) {
      if (event.hasOwnProperty('search')) {
        delete event['search'];
        delete event['search_fields'];
      }
      if (JSON.stringify(event) === JSON.stringify(this.prevFilter)) {
        this.filter = true;
      } else {
        this.filter = false;
      }

      if (Object.keys(event).length > 0 && !this.filter) {
        this.filter = true;
        this.loaded = false;
        let urlParam, searchUrl='';
        this.prevFilter
        Object.entries(event).forEach(([key, value],index) => {
          if (key === "start_date") {
            let val: any = value;
            const dates = val.split(",");
            if (dates.length > 1) {
              urlParam = 'start_date=' + dates[0] + '&end_date=' + dates[1];
            } else if (dates.length === 1) {
              urlParam = 'start_date=' + dates[0];
            }
          }else{
            urlParam = key.replace('__in', '') + '=' + value.toString();
          }
          this.prevFilter[key] = value;
          if (index == 0) {
            if (this.selectedOption.url.includes('?')) {
              searchUrl += this.selectedOption.url + '&' + urlParam;
            } else {
              searchUrl += this.selectedOption.url + '?' + urlParam;
            }
          } else {
            searchUrl += '&' + urlParam;
          }
        });
        this.getData(searchUrl);
      } else if (Object.keys(event).length == 0) {
        this.filter = false;
        this.prevFilter = {};
        this.historyLog = this.originalList;
      }
    }
  }

  getTabData(tabName) {
    this.service.getTabConfiguration(tabName).subscribe((result: any) => {
      this.dropdownOptions = [];
      if (result && result.length > 0 && result[0].tab.length > 0) {
        //append text to display name
        let tabs = result[0].tab.map(element => {
          if (element.meta && element.meta.hasOwnProperty('appendUrlEntity') && element.meta['appendUrlEntity']) {
            let urlParam;
            if (this.detailsData && this.detailsData['type']) {
              urlParam = this.detailsData['type'] ? this.detailsData['type'] : '';
            }
            element.displayName = element.displayName + ' ' + urlParam.toLowerCase();
          }
          return element;
        });

        //filter tabs based on history type
        let filteredTabs = tabs.filter((tab) => {
          let check = false;
          if (tab.meta && tab.meta['parentAssociations']) {
            tab.meta['parentAssociations'].forEach(parent => {
              let entity = parent['entity'];
              if (entity["parent"] == this.detailsData['type']) {
                //url is getting appended here and the config in cosmetix 
                tab.countEndPoint = entity["globalUrl"].replace("$id", this.detailsData['id']);
                let dropDown = { label: tab.displayName, name: tab.name, url: tab.countEndPoint, tab: tab };
                this.dropdownOptions.push(dropDown);
                if (tab.controlType === "datatable") {
                  this.getData(tab.countEndPoint);
                }
                (!tab.meta['Fixed']) ? this.associationTabs.push(tab) : "";
                check = true;
              }
            });
          }
          if (check) {
            return tab;
          }
        });

        //sort based on ordering number
        this.views = filteredTabs.sort((a, b) => a.orderingNumber - b.orderingNumber);
      }

      //meta
      if (result[0].meta) {
        this.metaData = result[0].meta;
        if(this.metaData.hasOwnProperty('title')){
          this.title = this.metaData.title;
        }
      }
      this.selectedOption = this.dropdownOptions[0];
    });
  }

  dropDownSelect(event: any) {
    this.filter = false;
    this.selectedOption = event;
    this.selectedView = this.views.find(ele => ele.name === event.name);
    this.searchUrl = undefined;
    if (this.selectedView) {
      this.searchShowable = this.selectedView.meta ? (this.selectedView.meta['enableSearch'] ? this.selectedView.meta['enableSearch'] : false) : false;
    }
  }
}