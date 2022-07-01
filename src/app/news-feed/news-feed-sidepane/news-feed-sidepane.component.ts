import {Component, EventEmitter, HostListener, OnInit, Output, TemplateRef, ViewChild,} from "@angular/core";
import { Router } from "@angular/router";
import { debounceTime } from 'rxjs/operators';
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { ApiService } from "src/app/_services/api.service";
import { EllipsesDirective } from "src/app/shared-module/_directive/ellipses.directive";
import { Utility } from "src/app/_helper/utils";

@Component({
  selector: "app-news-feed-sidepane",
  templateUrl: "./news-feed-sidepane.component.html",
  styleUrls: ["./news-feed-sidepane.component.scss"],
})
export class NewsFeedSidepaneComponent implements OnInit {
  @Output() public closed = new EventEmitter<boolean>();
  @ViewChild("searchval") searchvalue;
  @ViewChild(EllipsesDirective) ellipDir;
  OpenSearch: boolean = false;
  modalRef: BsModalRef;
  displaySidePane: boolean;
  newsFeed: any = [];
  loaded = false;
  page: number = 1;
  pageSize = 8;
  offset: number;
  tooltip = "";
  closeSidePane: boolean;
  showClearIocn: boolean = false;
  searchValue: string = "";
  stopLoadMore: boolean = false;
  showChannel = false;
  fullyLoad: boolean = false;
  id: any = '';
  clientInfo: any;
  searchedWord = "";
  newsArray: any;
  noSearchResults: boolean = false;
  resp: any = [];
  clientName: any;
  nodataFound: boolean = false;
  idArr = [];
  looking: boolean = false;
  fetching: boolean = false;
  datastore = [];
  activeUrl: string;

  constructor(private modalService: BsModalService, private api: ApiService, private router: Router) { }

  ngOnInit(): void {
    this.displaySidePane = false;
  }

  loadNewsFeed() {
    this.nodataFound = false;
    document.body.style.overflow = "hidden";
    this.stopLoadMore = false;
    this.fullyLoad = false;
    this.loaded = true;
    this.page = 1;
    this.noSearchResults = false;
    this.searchedWord = "";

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
    this.displaySidePane = true;
    this.closeSidePane = false;
  }

  getClientInfo(type: string) {
    this.api['getChannels' + type + 'MetaDataById'](this.id, 'fields=id,name,logoImage,tags').subscribe((result: any) => {
      this.clientInfo = result;
      if (this.clientInfo) {
        this.clientName = this.clientInfo.name;
        this.getData();
      }
    });
  }

  getData() {
    this.fetching = true;
    this.fullyLoad = false;
    this.api.getNewsFeeds(this.clientName, this.page, this.pageSize, this.searchedWord)
      .pipe(debounceTime(500)).subscribe(
        (response) => {
          this.loaded = false;
          this.looking = false;
          this.fetching = false;
          this.resp = response[0].results[0].client_list[0].brand_list[0].newsfeed_items[0].Feeds;
          this.stopLoadMore = false;
          if (this.resp.length == 0) {
            this.nodataFound = true;
          } else {
            this.nodataFound = false;
          }

          if (this.page > 1) {
            if (this.resp.length == 0) {
              this.stopLoadMore = true;
              this.fullyLoad = true;
            } else {
              this.newsFeed = this.newsFeed.concat(this.resp);
            }
          } else {
            this.newsFeed = this.resp;
          }

          if (this.searchedWord != "") {
            if (this.resp.length == 0) {
              this.noSearchResults = true;
            } else {
              this.noSearchResults = false;
            }
          }

        },
        (error) => {
          console.log("news feed error", error);
        }
      );
  }

  ellipseTextTrunc(text, i) {
    let newsTitleDiv = document.getElementsByClassName("newsTitleDiv");
    let parentWidth = newsTitleDiv[i].clientWidth;
    let textLength = text.toString().length;
    let element = document.createElement('canvas');
    let context = element.getContext("2d");
    let wordLength = context.measureText(text).width;
    if (wordLength > parentWidth) {
      let finallength = Math.round((text.length / wordLength) * parentWidth);
      let truncatedText = text.toString().substring(0, finallength - 25) + '...' + text.toString().substring(textLength - 3, textLength);
      return truncatedText;
    }
    else {
      return text;
    }
  }

  timeAgo(value: any, args?: any): any {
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

  openNewTab(url) {
    window.open(url);
  }

  searchToggle() {
    this.OpenSearch = !this.OpenSearch;
    document.getElementById("searchinput").focus();
  }

  onKey(event: any) {
    this.searchedWord = event.target.value;
    this.page = 1;
    this.newsFeed = [];
    this.loaded = false;
    this.noSearchResults = false;
    this.nodataFound = false;
    if (this.searchedWord != "") {
      this.showClearIocn = true;
      this.looking = true;
      this.getData();
      if (this.newsFeed.length == 0) {
        // this.noSearchResults = true;
      } else {
        // this.noSearchResults = false;
        this.nodataFound = false;
      }
    } else {
      this.showClearIocn = false;
      this.noSearchResults = false;
      this.loaded = false;
      this.getData();
    }
  }

  clearInput() {
    this.newsFeed = [];
    this.searchvalue.nativeElement.value = "";
    this.showClearIocn = false;
    this.searchedWord = "";
    this.noSearchResults = false;
    this.getData();
  }

  @HostListener("scroll")
  scroll() {
    let obj = document.getElementById("nfsidepane-body");
    let objScrollHeight = Math.round(obj.scrollTop * 100) / 100; //div's total scroll height icluding margin, padding etc...
    //offsetHeight=height of div after removing padding, margin etc..

    if (objScrollHeight >= obj.scrollHeight - obj.offsetHeight - 10 && !this.stopLoadMore) {
      this.fetching = false;
      this.page += 1;
      this.stopLoadMore = true;
      this.getData();
      // setTimeout(() => {
      //   this.loaded = false;
        
      // }, 1000);
    }
  }

  closeNewsFeed() {
    this.OpenSearch = false;
    this.modalService.hide();
    this.newsFeed = [];
    this.closeSidePane = true;
    this.noSearchResults = false;
    setTimeout(() => {
      this.displaySidePane = false;
      document.body.style.overflowY = "scroll";
    }, 500);
  }

}
