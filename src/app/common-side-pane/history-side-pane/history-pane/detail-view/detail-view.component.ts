import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { FilterPipe } from 'src/app/_pipes/filter/filter.pipe';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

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
  @Output() detailData = new EventEmitter<{}>();
  private subject: Subject<any> = new Subject();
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
  //search
  searchUrl: string;
  darkBackground = false;
  searchShowable: boolean = false;
  searchValue: string = '';
  searchFields: string = '';
  searchInput = false;
  //filter 
  filter: boolean = false;
  prevFilter: any = {};
  constructor(private dataShare: DataShareService,
    private service: ApiService,
    private textFilter: FilterPipe,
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
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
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

  getData(url: string) {
    this.service.getResponseByUrl(url).subscribe(result => {
      this.data = result.changelog;
      this.historyLog = [];
      this.data.map((item: any) => Object.values(item['fields']).forEach((value) => {
        let data = {
          fields__field: value['field'], fields__content_name: value['content_name'] ? value['content_name'] : '-', fields__content_id: value['content_id'] ? value['content_id'] : '',
          fields__old__name: value['old'] ? (value['old']['name'] ? value['old']['name'] : (value['old'].length > 0 ? value['old'][value['old'].length - 1]['name'] : '-')):'',
          fields__old__id: value['old'] ? (value['old']['id'] ? value['old']['id'] : (value['old'].length > 0 ? value['old'][value['old'].length - 1]['id'] : '-')):'',
          fields__new__name: value['new'] ? (value['new']['name'] ? value['new']['name'] : (value['new'].length > 0 ? value['new'][0]['name'] : '-')):'',
          fields__new__id:  value['new'] ? (value['new']['id'] ? value['new']['id'] : (value['new'].length > 0 ? value['new'][0]['id'] : '-')):'',
          ...item
        };
        // success-row  rejected-row  pending-row
        if (item && item['history_reason']) {
          data['customClass'] = item['history_reason'] == "Approved" ? 'success-row' : (item['history_reason'] == "Submit for approvals" ? 'pending-row' : (item['history_reason'] == "Rejected" ? 'rejected-row' : ''))
        }
        this.historyLog.push(data);
      }));
      if(!this.filter){
        this.originalList = this.historyLog;
      }
      this.loaded = true;
      this.dataShare.setLoaderState({ loading: false });
    }, (error => {
      this.dataShare.setLoaderState({ loading: false });
    }))
  }

  filterSearchTextData($event) {
    if ($event == " " || !$event) {
      this.historyLog = this.originalList;
    } else {
      let filterSearchData = this.textFilter.transform(this.historyLog, $event);
      this.historyLog = filterSearchData[0] !== -1 ? filterSearchData : [];
    }
  }

  filterData(event) {
    if(JSON.stringify(event) === JSON.stringify(this.prevFilter)){
      this.filter = true;
    } else {
      this.filter = false;
    }
    if (Object.keys(event).length > 0 && !this.filter) {
      this.filter = true;
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
      let urlParam, urlvalues, searchUrl;
      Object.entries(event).forEach(([key, value]) => {
        this.prevFilter[key] = value;
        urlParam = key.replace('__in', '');
        urlvalues = value.toString();
      });
      searchUrl = this.selectedOption.url + '?' + urlParam + '=' + urlvalues;
      this.getData(searchUrl);
    } else if (Object.keys(event).length == 0) {
      this.filter = false;
      this.prevFilter = {};
      this.historyLog = this.originalList;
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
            element.displayName = element.displayName + ' ' + urlParam;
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
                tab.countEndPoint = entity["globalUrl"].replace("$id", this.detailsData['id']);
                let dropDown = { label: tab.displayName, name: tab.name ,url:  tab.countEndPoint};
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
      }
      this.selectedOption = this.dropdownOptions[0];
    });
  }

  dropDownSelect(event: any) {
    this.selectedOption = event;
    this.selectedView = this.views.find(ele => ele.name === event.name);
    this.searchUrl = undefined;
    if (this.selectedView) {
      this.searchShowable = this.selectedView.meta ? (this.selectedView.meta['enableSearch'] ? this.selectedView.meta['enableSearch'] : false) : false;
    }
  }
}
