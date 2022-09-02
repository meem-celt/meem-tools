import { ChangeDetectorRef, Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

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
  channelInfo: any;
  clientName = '';
  searchValue = '';
  searchInput: boolean;
  searchSubject: Subject<string> = new Subject();
  searchSubscription: Subscription;
  loader = true;
  newsFeed: any[] = [];
  page = 0;
  randomColor: string;

  constructor (private service: ApiService, private router: Router, private cdr: ChangeDetectorRef, 
    private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.randomColor = this.dataShare.getRandomColor();
    this.searchSubscription = this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
      this.page = 0;
      this.newsFeed = [];
      this.getData();
      this.cdr.detectChanges();
    });
    if (this.data?.id) {
      this.id = this.data.id;
      this.activeUrl = this.data.activeUrl;
    } else {
      [this.activeUrl, this.id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
      if (this.activeUrl.indexOf('advertiser') > -1) {
        this.getchannelInfo('Adverstiser');
      } else if (this.activeUrl.indexOf('brand') > -1) {
        this.getchannelInfo('Brand');
      } else if (this.activeUrl.indexOf('agency') > -1) {
        this.getchannelInfo('Agency');
      } else {
        this.getData();
      }
    }
  }

  getchannelInfo(type: string) {
    this.service['getChannels' + type + 'MetaDataById'](this.id, 'fields=id,name,logoImage,tags').subscribe((result: any) => {
      if (result) {
        this.clientName = '&' + type.toLowerCase() + '_name=' + result.name;
        this.channelInfo = result;
        this.cdr.detectChanges();
        this.getData();
      }
    });
  }

  getData() {
    this.loader = true;
    this.service.getNewsFeeds(this.clientName, this.page, this.searchValue).subscribe(response => {
      let feeds = [];
      response.forEach((res: any) => {
        if (res?.results?.[0]?.client_list?.[0]?.brand_list?.[0]?.newsfeed_items?.[0]?.Feeds) {
          feeds = feeds.concat(res.results[0].client_list[0].brand_list[0].newsfeed_items[0].Feeds);
        }
      });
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

  get backgroundcolor(): string {
    let element = <HTMLElement>document.getElementsByClassName('oval rounded-circle')?.[0];
    if (element) {
      return element.style.backgroundColor;
    } else {
      return this.randomColor;
    }
  }

  @HostListener("scroll")
  scroll(event: any) {
    let obj: HTMLElement = event.target;
    let objScrollHeight = Math.round(obj.scrollTop * 100) / 100;
    if (objScrollHeight >= obj.scrollHeight - obj.offsetHeight - 10 && this.page != -1) {
      this.page += 1;
      this.getData();
    }
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }
}
