import { Component, EventEmitter, HostListener, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';


@Component({
  selector: 'app-global-view',
  templateUrl: './global-view.component.html',
  styleUrls: ['./global-view.component.scss']
})
export class GlobalViewComponent {
  @Input() buttonConfig: any;
  @Input() globalUrl: string;
  @Input() objectType: string;
  @Input() tabData: any;
  @Input() expandSidePane: any;
  @Input() breadCrumbTitle:string;
  @Input() globalSearchTerm:string;
  searchUrl:string;
  currentSearchUrl:string;
  globalData = [];
  loaded = false;
  scrollLoader = false;
  @Output() public detailData = new EventEmitter<{}>();
  startHistory = 0;
  isNavigationLink = false;
  search: boolean = false;
  params = 'start=0';

  constructor(private api: ApiService,
    private dataShare: DataShareService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.hasOwnProperty('globalUrl') && changes.globalUrl && changes.globalUrl.currentValue) {
      if (changes.globalUrl.currentValue.includes('search')) {
        this.search = true;
      }
      this.globalData = [];
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane? 80 : 85 });
      this.getGlobalData();
    }
    if(changes.hasOwnProperty('globalSearchTerm') && changes.globalSearchTerm.currentValue){
      this.loaded = false;
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane? 80 : 85 });
      this.searchData(changes.globalSearchTerm.currentValue);
    } else if(changes.hasOwnProperty('globalSearchTerm') && changes.globalSearchTerm.currentValue==""){
      this.startHistory = 0;
      this.params = 'start='+this.startHistory;
      this.globalData =[];
      this.currentSearchUrl=undefined;
      this.search = false;
      if(changes.globalSearchTerm.previousValue){
        this.loaded = false;
        this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane? 80 : 85 });
        this.getGlobalData();
      }
    }
  }

  onClick(data, type) {
    this.detailData.emit({ 'globalName': this.breadCrumbTitle, 'isOpened': 'true', 'id': data['id'], 'name': data['name'], 'type': type, 'tab': this.buttonConfig.meta['detailTab'], 'proposal': data['proposal'] ? data['proposal'] : '', 'campaign': data['campaign'] ? data['campaign'] : '', 'content_type_id': data['content_type_id'] ? data['content_type_id'] : '' });
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('global-history-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {
      this.params = 'start='+this.startHistory;
      this.getGlobalData();
    }
  }

  searchData(term:any){
    this.search = true;
    this.currentSearchUrl;
    if(this.searchUrl){
      this.currentSearchUrl = this.searchUrl.replace("$str", term);
    }
    this.getGlobalData();
  }

  getGlobalData() {
    if (this.startHistory !== null && this.globalUrl) {
      this.scrollLoader = true;
      let changeHistory;
      if (!this.search) {
        if (this.globalUrl.includes('?')) {
          changeHistory = this.globalUrl + '&' + this.params;
        } else {
          changeHistory = this.globalUrl + '?' + this.params;
        }
      } else {
        changeHistory = this.currentSearchUrl ? this.currentSearchUrl : this.globalUrl;
      }

      this.api.getBaseURL(changeHistory).subscribe(result => {
        if (result && result.results && result.results.length > 0) {
          if (this.tabData && this.tabData.meta && this.tabData.meta.hasOwnProperty('changeParamName')) {
            result.results = result.results.map(ele => {
              if (ele.hasOwnProperty(this.tabData.meta['changeParamName']['from'])) {
                ele[this.tabData.meta['changeParamName']['to']] = ele[this.tabData.meta['changeParamName']['from']];
                delete ele[this.tabData.meta['changeParamName']['from']];
              }
              return ele;
            })
          }
          if (this.tabData && this.tabData.meta && this.tabData.meta.hasOwnProperty('enableSearch') && this.tabData['meta']['enableSearch']) {
            this.searchUrl = this.tabData['meta']['searchUrl'];
          }

          if (this.search) {
            this.globalData = result.results;
            this.startHistory = 0;
          } else {
            this.globalData = this.globalData.concat(result.results);
            this.startHistory += result.results.length;
          }

        } else {
          if (this.search) {
            this.globalData = [];
            this.startHistory = 0;
          }
        }
        this.stopLoading();
      }, err => {
        this.stopLoading();
      });
    } else {
      this.stopLoading();
    }
  }

  stopLoading() {
    this.scrollLoader = false;
    this.loaded = true;
    this.dataShare.setLoaderState({ loading: false, loaderPosition: 80 });
  }

}
