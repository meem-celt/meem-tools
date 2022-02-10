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
export class DetailViewComponent implements OnInit {
  @Input() id: number;
  @Input() historyURL: any;
  @Input() detailsData: any;
  @Input() activeUrl: string;
  @Input() buttonConfig: any;
  @Output() detailData = new EventEmitter<{}>();
  @Input() associationTab: string;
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

  constructor(private dataShare: DataShareService,
    private service: ApiService,
    private textFilter: FilterPipe,
    ) { 
      this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
        if(searchTextValue==""){
          this.searchUrl = this.selectedView.countEndPoint;
        }else {
          this.searchValue = searchTextValue;
          this.searchUrl = this.selectedView.meta['searchUrl'].replace("$str", this.searchValue).replace('$id',this.id);
        }
      });
    }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.id.currentValue) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
      this.loaded = false;
      this.getTabData(this.associationTab);
    }
  }

  ngAfterViewInit() {
  }

  
  onValueChanges(e: any) {
    this.subject.next(e.target.value);
  }

  enableSearch(event: any) {
    this.searchShowable = event;
  }
  
  showDetailData (event: any) {
    this.detailData.emit(event);
  }
  
  getData(url: string) {
    this.service.getResponseByUrl(url).subscribe(result => {
      this.data = result.changelog;
      this.historyLog = [];
      this.data.map((item: any) => Object.values(item['fields']).forEach((value) => {
        let data = {
          fields__field: value['field'], fields__content_name: value['content_name'], fields__content_id: value['content_id'],
          fields__old__name: value['old']['name'], fields__old__id: value['old']['id'], fields__new__name: value['new']['name'], fields__new__id: value['new']['id'],
          history_user: item['history_user'], history_date: item['history_date'], history_id: item['history_id']
        };
        this.historyLog.push(data);
      }));
      this.originalList = this.historyLog;
      this.loaded = true;
      this.dataShare.setLoaderState({ loading: false });
    }, (error => {
      this.dataShare.setLoaderState({ loading: false });
    }))
  }

  filterSearchTextData($event) {
    if($event==" "|| !$event){
       this.historyLog = this.originalList;
    }else{
      let filterSearchData = this.textFilter.transform(this.historyLog, $event);
      this.historyLog = filterSearchData[0] !== -1 ? filterSearchData : [];
    }
  }

  getTabData(tabName) {
    this.service.getTabConfiguration(tabName).subscribe((result: any) => {
      this.dropdownOptions = [];
      if (result && result.length>0 && result[0].tab.length > 0) {
        //append text to display name
        let tabs = result[0].tab.map(element => {
          if (element.meta && element.meta.hasOwnProperty('appendUrlEntity') && element.meta['appendUrlEntity']) {
            let urlParam;
            if (this.detailsData && this.detailsData['type']) {
              urlParam = this.detailsData['type'] ? this.detailsData['type'] :'';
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
                let dropDown = { label: tab.displayName, name: tab.name , tab: tab};
                this.dropdownOptions.push(dropDown);
                tab.countEndPoint = entity["globalUrl"].replace("$id", this.detailsData['id']);
                if (tab.controlType === "datatable") {
                  this.getData(tab.countEndPoint);
                }
                (!tab.meta['Fixed']) ? this.associationTabs.push(tab) : "";
                if(tab.meta['Fixed'] && tab.controlType !== "datatable"){
                  this.loaded = true;
                  this.dataShare.setLoaderState({ loading: false });
                }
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
    this.selectedView = this.views.find(ele=>ele.name===event.name);
    this.searchUrl = undefined;
    if(this.selectedView){
      this.searchShowable = this.selectedView.meta ? (this.selectedView.meta['enableSearch'] ? this.selectedView.meta['enableSearch'] : false) : false;
    }
  }
}
