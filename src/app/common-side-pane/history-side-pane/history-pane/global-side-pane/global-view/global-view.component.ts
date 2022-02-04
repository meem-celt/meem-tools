import { Component, EventEmitter, HostListener, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';


@Component({
  selector: 'app-global-view',
  templateUrl: './global-view.component.html',
  styleUrls: ['./global-view.component.scss']
})
export class GlobalViewComponent implements OnInit {
  @Input() buttonConfig: any;
  @Input() globalUrl: string;
  @Input() objectType: string;
  gloabalData = [];
  loaded = false;
  scrollLoader = false;
  @Output() public detailData = new EventEmitter<{}>();
  startHistory = 0;
  isNavigationLink = false;
  search: boolean = false;
  params = {
    '&start' : 0,
  }
  
  constructor(private api: ApiService,
    private dataShare: DataShareService) {}

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.globalUrl && changes.globalUrl.currentValue){
      if(changes.globalUrl.currentValue.includes('search')){
        this.search = true;
      }
      this.gloabalData = [];
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
      this.getGlobalData();
    }
  }

  ngAfterViewInit() {
  }

  onClick(data, type) {
    if (type == "goal") {
      this.api.getGoalDeliveryDataById(data['id']).subscribe(element => {
        data['campaign'] = element['campaign'];
        this.detailData.emit({ 'globalName': 'Change History', 'isOpened': 'true', 'id': data['id'], 'name': data['name'], 'type': type, 'tab': this.buttonConfig.meta['detailTab'], 'campaign': data['campaign'] ? data['campaign'] : '' });
      })
    } else if (type == "proposal line item") {
      let params = { fields: 'proposal' }
      let url = data['id'] + '/?';
      this.api.getProposalLineItem(url, params).subscribe(element => {
        data['proposal'] = element['proposal'];
        this.detailData.emit({ 'globalName': 'Change History', 'isOpened': 'true', 'id': data['id'], 'name': data['name'], 'type': type, 'tab': this.buttonConfig.meta['detailTab'], 'proposal': data['proposal'] ? data['proposal'] : '' });
      })
    } else {
      this.detailData.emit({ 'globalName': 'Change History', 'isOpened': 'true', 'id': data['id'], 'name': data['name'], 'type': type, 'tab': this.buttonConfig.meta['detailTab'] });
    }

  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('global-history-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {  
      this.params['start'] = this.startHistory;
      this.getGlobalData(); 
    }
  }

  getGlobalData() {
    if (this.startHistory !== null && this.globalUrl) {
      this.scrollLoader = true;
      let changeHistory;
      if(!this.search) {
        changeHistory = this.globalUrl + this.api.toQueryParams(this.params);
      } else {
        changeHistory = this.globalUrl;
      }
       
      this.api.getResponseByUrl(changeHistory).subscribe(result => {
        if (result && result.results && result.results.length > 0) {
          this.gloabalData = this.gloabalData.concat(result.results);
          this.startHistory += result.results.length;
        } else {
          this.startHistory = 0;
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
