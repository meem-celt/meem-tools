import {Component, EventEmitter, HostListener, OnInit, Output, TemplateRef, ViewChild,} from "@angular/core";
import { debounceTime } from 'rxjs/operators';
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { ApiService } from "../../_services/api.service";
import { NewsFeedService } from "../news-feed.service";
import { EllipsesDirective } from "src/app/shared-module/_directive/ellipses.directive";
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
  showAdv: boolean = false;
  fullyLoad: boolean = false;
  advId: any = "";
  clinetInfo: any;
  searchedWord = "";
  newsArray: any;
  noSearchResults: boolean = false;
  resp: any = [];
  clientName: any;
  endPoint: any;
  nodataFound: boolean = false;
  idArr = [];
  looking: boolean = false;
  fetching: boolean = false;
  datastore = [];

  constructor(
    private modalService: BsModalService,
    private api: ApiService,
    private newsfeedApiService: NewsFeedService
  ) { }

  ngOnInit(): void {
    this.displaySidePane = false;
  }

  loadNewsFeed() {
    this.nodataFound = false; //nodata div hide
    document.body.style.overflow = "hidden";
    this.stopLoadMore = false;
    this.fullyLoad = false;
    this.loaded = true;
    this.page = 1;
    this.noSearchResults = false;
    this.searchedWord = "";

    let url = window.location.href;
    if (url.indexOf("advertiser") > -1) {
      this.advId = url.split("/").pop();
      this.getClientInfo("advertiser");
      this.showAdv = true;
    } else if (url.indexOf("brand") > -1) {
      this.advId = url.split("/").pop();
      this.getClientInfo("brand");
      this.showAdv = true;
    } else if (url.indexOf("agency") > -1) {
      this.advId = url.split("/").pop();
      this.getClientInfo("agency");
      this.showAdv = true;
    } else {
      this.showAdv = false;
      this.endPoint = "get_news_feed_v2";
      this.getData();
    }
    this.displaySidePane = true;
    this.closeSidePane = false;
  }

  getClientInfo(type) {
    this.endPoint = "get_news_feed_v2";
    this.newsfeedApiService.getClient(this.advId, type).subscribe((resp) => {
      this.clinetInfo = resp;
      console.log("clientInfo = ", this.clinetInfo);
      if (this.clinetInfo) {
        this.clientName = this.clinetInfo.name;
        this.getData();
      }
      // this.clientName = this.clinetInfo.name
    });
  }

  getData() {
    this.fetching = true;
    this.fullyLoad = false;
    this.newsfeedApiService.getNewsFeeds(this.endPoint, this.clientName, this.page, this.pageSize, this.searchedWord)
      .pipe(debounceTime(500)).subscribe(
        (response) => {
          this.loaded = false;
          this.looking = false;
          this.fetching = false;
          this.resp = response[0].results[0].client_list[0].brand_list[0].newsfeed_items[0].Feeds;
          console.log("resp = ", this.resp);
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

  getFirstLetter(text) {
    return text.charAt(0);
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
    this.advId = "";
    this.newsFeed = [];
    this.closeSidePane = true;
    this.noSearchResults = false;
    setTimeout(() => {
      this.displaySidePane = false;
      document.body.style.overflowY = "scroll";
    }, 500);
  }

}
