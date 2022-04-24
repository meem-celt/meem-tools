import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-ad-detail',
  templateUrl: './ad-detail.component.html',
  styleUrls: ['./ad-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class AdDetailComponent implements OnInit {

  adId;
  metaData = [];
  expandDeliveryStatus = false;
  adDetails;
  count;
  counter;
  adTargetingData;
  end = 3;
  adOptionsCount: number;
  expand = false;
  expandMetaData = false;
  adSummary;
  adServer;
  page = "adDetail";
  targetingType = "ad";

  @ViewChild('title', { static: false }) title: ElementRef;
  loaded = false;
  metaDataLoaded = false;
  adDetailInfo: any;
  contextualPageName: string;

  dataSubscription: any;
  Utility = Utility;

  constructor(
    private service: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService) {
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.adId = params['id'];
    });
    this.dataSubscription = this.service.getAdDetails(this.adId)
      .subscribe((result: any) => {
        this.adDetails = result;
        this.adTargetingData = result['targetingJSON'];
        this.adServer = result['campaignAdTarget']['server']['name'];
        this.breadcrumbService.addBreadcrumb({ type: 'Ad Detail', label: this.adDetails.name, url: this.router.url });
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': 'icon3-ads', 'data': this.adDetails, 'id': this.adId,
        });
        (this.adDetails?.current_user_permission) ? this.dataShare.setPermission(this.adDetails.current_user_permission) : '';
        this.counter = '1';
        this.loaded = true;
        this.getMetaData(this.adId);
        this.getSummaryData();
      });
  }

  expandView() {
    this.expand = !this.expand;
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }

  getMetaData(id) {
    this.service.getAdMetadata(id).subscribe(result => {
      if (result) {
        this.metaData = result;
        this.metaDataLoaded = true;
        this.count = Object.keys(this.metaData).length;
      }
    },error => {
        this.metaData = [];
        this.metaDataLoaded = true;
        this.count = 0;
      });
  }
  
  setElementCount(count) {
    this.count = count;
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }

  getSummaryData() {
    this.service.getAdDetails(this.adId)
      .subscribe((result: any) => {
        if (result) {
          this.adSummary = result['targetingJSON'];
        }
      });
  }

  valueChangeDetect(event) {
    if (event) {
      this.getSummaryData();
    }
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
  }
}
