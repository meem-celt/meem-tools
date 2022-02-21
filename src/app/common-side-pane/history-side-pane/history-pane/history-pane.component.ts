import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-history-pane',
  templateUrl: './history-pane.component.html',
  styleUrls: ['./history-pane.component.scss']
})
export class HistoryPaneComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  @Input() enlargeSidePane: boolean;
  private subject: Subject<any> = new Subject();
  currentBreadCrumb: any;
  detailsData: any;
  loaded = false;
  isGlobal: boolean;
  title: string;
  buttonConfigs: any;
  activeUrl: string;
  urlId: string;
  globalName:string;
  //search
  dataTableSearch = false;
  searchUrl: string;
  darkBackground = false;
  searchShowable: boolean = false;
  searchValue: string = '';
  searchFields: string = '';
  searchInput = false;
  globalSearchTerm:string;
  constructor(private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
      [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
      this.getPageConfig(); 
      this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
          this.globalSearchTerm = searchTextValue;
      });
  }

  ngOnInit(): void {
  
   }

  ngAfterContentChecked() { 
    this.cdr.detectChanges();
  }

  closeNav() {
    this.closePane.emit(false);
  }

  onValueChanges(e: any) {
    this.subject.next(e.target.value);
  } 

  enableGlobalSearch(event){
    if(event.hasOwnProperty('enableSearch')){
      this.searchShowable = event.enableSearch;
    }
  }

  setDetailsData(event: any) {
    if (event) {
      event['type'] = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.detailsData = event;
      this.isGlobal = false;
    }
    this.currentBreadCrumb = null;
  }

  setCurrentData(i: number) {
    let len = this.detailsData.breadCrumb.length;
    this.detailsData.breadCrumb.splice(i + 1, len - i + 1);
    let currentData = this.detailsData.breadCrumb[this.detailsData.breadCrumb.length - 1];
    this.detailsData['id'] = currentData['id'];
    this.detailsData['name'] = currentData['name'];
    this.detailsData['type'] = currentData['type'] ;
    this.detailsData['data'] = currentData['data'];
    if (this.detailsData['isShowErrorLogData']) {
      delete this.detailsData['isShowErrorLogData'];
      this.detailsData['isShowDetailsData'] = true;
    }
    if(!currentData['content_type_id'] && currentData.hasOwnProperty('url')){
      let url = currentData['url'] + currentData['id'] + '/' + '?fields=id,content_type_id,content_type_name';
      this.service.getResponseByUrl(url).subscribe(result => {
        this.detailsData['content_type_id'] = result['content_type_id'];
        this.detailsData['content_type_name'] = result['content_type_name'];
        this.currentBreadCrumb = this.detailsData;
      });
    }else{
      this.detailsData['content_type_id'] = currentData['content_type_id'];
      this.currentBreadCrumb = this.detailsData;
    }
  }

  goBack() {
    let len = this.detailsData.breadCrumb.length;
    this.setCurrentData(len-2);
  }

  getPageConfig() {
    this.dataShare.getToggleCommonSidePaneState().subscribe(res => {
      if (res && res['isOpened']) {
        this.globalName = res['globalName']
        this.isGlobal = res['globalUrl'];
        let config = res['config'];
        this.buttonConfigs = res['config'];
        this.loaded = true;
        //Title
        if (config && config.hasOwnProperty('meta')) {
          if (config['meta'].hasOwnProperty('title')) {
            this.title = config['meta']['title'];
          } else {
            this.title = config['name']
          }
        }
        //check for global urls
        let checkForGlobal = false;
        if (config && config['meta'].hasOwnProperty('globalUrl')) {
          config['meta']['globalUrl'].forEach((element: any) => {
            if (element === this.activeUrl) {
              checkForGlobal = true;
            }
          });
          if (checkForGlobal) {
            this.isGlobal = true;
          } else {
            this.isGlobal = false;
          }
        }
      }
    });
  }
}
