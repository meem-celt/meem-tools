import { ChangeDetectorRef, Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-news-feed-pane',
  templateUrl: './news-feed-pane.component.html',
  styleUrls: ['./news-feed-pane.component.scss']
})

export class NewsFeedPaneComponent implements OnInit, OnDestroy {
  @Output() closePane = new EventEmitter<boolean>();
  @Input() data: any;
  id: number;
  activeUrl: string;
  showChannel: boolean;
  clientInfo: any;
  clientName: string;
  searchValue: string;
  searchInput: boolean;
  searchSubject: Subject<string> = new Subject();
  searchSubscription: Subscription;
  loader = true;
  newsFeed: any[] = [];
  page = 0;

  constructor (private service: ApiService, private router: Router, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.searchSubscription = this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
      this.page = 0;
      this.getData();
    });
    if (this.data?.id) {
      this.id = this.data.id;
      this.activeUrl = this.data.activeUrl;
    } else {
      [this.activeUrl, this.id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
      if (this.activeUrl.indexOf('advertiser') > -1) {
        this.getClientInfo('Adverstiser');
        this.showChannel = true;
      } else if (this.activeUrl.indexOf('brand') > -1) {
        this.getClientInfo('Brand');
        this.showChannel = true;
      } else if (this.activeUrl.indexOf('agency') > -1) {
        this.getClientInfo('Agency');
        this.showChannel = true;
      } else {
        this.showChannel = false;
        this.getData();
      }
    }
  }

  getClientInfo(type: string) {
    this.service['getChannels' + type + 'MetaDataById'](this.id, 'fields=id,name,logoImage,tags').subscribe((result: any) => {
      this.clientInfo = result;
      if (this.clientInfo) {
        this.clientName = this.clientInfo.name;
        this.cdr.detectChanges();
        this.getData();
      }
    });
  }

  getData() {
    this.loader = true;
    
    this.service.getNewsFeeds(this.clientName, this.page, this.searchValue).subscribe(response => {
      let feeds = response[0].results[0].client_list[0].brand_list[0].newsfeed_items[0].Feeds;
      this.newsFeed = this.newsFeed.concat(feeds);
      if (this.page > 1 && !feeds.length) {
        this.page = -1;
      }
      this.loader = false;
      this.cdr.detectChanges();
    });
  }

  onSearchValueChanges(event: string) {
    this.searchSubject.next(event);
  }

  timeAgo(value: any) {
    if (value) {
      const seconds = Math.floor((+new Date() - +new Date(value)) / 1000);
      if (seconds < 29)
        // less than 30 seconds ago will show as 'Just now'
        return "Just now";
      const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60,
        second: 1,
      };
      let counter;
      for (const i in intervals) {
        counter = Math.floor(seconds / intervals[i]);
        if (counter > 0)
          if (counter === 1) {
            return counter + " " + i + " ago"; // singular (1 day ago)
          } else {
            return counter + " " + i + "s ago"; // plural (2 days ago)
          }
      }
    }
    return value;
  }

  @HostListener("scroll")
  scroll(event: any) {
    console.log(event);
    // let obj = document.getElementById("nfsidepane-body");
    // let objScrollHeight = Math.round(obj.scrollTop * 100) / 100;

    // if (objScrollHeight >= obj.scrollHeight - obj.offsetHeight - 10 && !this.stopLoadMore) {
    //   this.page += 1;
    //   this.getData();
    // }
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }
}
