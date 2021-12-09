import { AfterViewInit, Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
@Component({
  selector: 'app-global-push-history',
  templateUrl: './global-push-history.component.html',
  styleUrls: ['./global-push-history.component.scss']
})
export class GlobalPushHistoryComponent implements OnInit, AfterViewInit {
  gloabalPushHistoryData = [];
  loaded = false;
  scrollLoader = false;
  @Output() public contextualHistoryEvent = new EventEmitter<{}>();
  startHistory = 0;
  showHistoryId: number;
  isNavigationLink = false;
  params = {
    'campaign_content_type': 388,
    'proposal_content_type':437,
    'limit': 15,
    'start': 0
  }
  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.getGloabalHistoryData();
  }

  ngAfterViewInit() { }

  onClick(id, name, type) {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': id, 'name': name, 'type' : type === 'Order' ? 'campaign' : type });
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('global-history-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight + 1 === (obj.scrollHeight - obj.offsetHeight) || objScrollHeight === (obj.scrollHeight - obj.offsetHeight)) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      this.getGloabalHistoryData();
    }
  }

  getGloabalHistoryData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      this.api.getGlobalPushHistory(this.api.toQueryParams(this.params)).subscribe(result => {
        if(result && result.results && result.results.length > 0) {
          this.gloabalPushHistoryData = this.gloabalPushHistoryData.concat(result.results);
          this.startHistory += 15;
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

}
