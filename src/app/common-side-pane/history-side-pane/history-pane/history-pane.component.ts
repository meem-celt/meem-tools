import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { Utility } from 'src/app/_helper/utils';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-history-pane',
  templateUrl: './history-pane.component.html',
  styleUrls: ['./history-pane.component.scss']
})
export class HistoryPaneComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  currentBreadCrumb: any;
  detailsData: any;
  loaded = false;
  isGlobal: boolean;
  title: string;
  buttonConfigs: any;
  private subject: Subject<any> = new Subject();
  //search
  darkBackground = false;
  searchShowable: boolean = false;
  searchValue: string = '';
  searchFields: string = '';
  searchInput = false;
  flag= false;
  activeUrl: string;
  urlId: string;
  constructor(private router: Router,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
      [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
      this.getPageConfig(); 
  }

  onValueChanges(e: any) {
    this.subject.next(e);
  }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
    });
   }

  ngAfterContentChecked() { 
    this.cdr.detectChanges();
  }

  closeNav() {
    this.closePane.emit(false);
  }

  setDetailsData(event: any) {
    if(event){
      this.detailsData = event;
      this.isGlobal = false;
    }
    this.currentBreadCrumb = null;
  }

  enableSearch(event: any) {
    this.searchShowable = event;
  }

  setCurrentData(i: number){
    let len = this.detailsData.breadCrumb.length;
    this.detailsData.breadCrumb.splice(i+1,len-i+1);
    let currentData = this.detailsData.breadCrumb[this.detailsData.breadCrumb.length-1];
    this.detailsData['id'] = currentData['id'];
    this.detailsData['name'] = currentData['name'];
    this.detailsData['type'] = currentData['type'];
    this.detailsData['data'] = currentData['data'];
    this.detailsData['index'] = i;
    this.currentBreadCrumb = this.detailsData;
  }

  getPageConfig() {
    this.dataShare.getToggleCommonSidePaneState().subscribe(res => {
      if (res && res['isOpened']) {
        this.isGlobal = res['globalUrl'];
        let config = res['config'];
        this.buttonConfigs = res['config'];
        this.loaded = true;
        //Title
        if (config.hasOwnProperty('meta')) {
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
