import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation]
})
export class AdvertiserDetailComponent implements OnInit, OnDestroy {
  @ViewChild('title', { static: false }) title: ElementRef;
  id: string;
  advertiser: any;
  advertiserSummaryData: any;
  page = DatatableConfig.ADVERTISER;
  expandTableView = false;
  field = 'advertiser__id';
  expandRevenue: boolean = false;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  advertiserLoaded = false;
  summaryLoaded = false;
  routeSubscription: Subscription;
  metaDataConfig = {
    templateRows: 1,
    isDetailPage: true
  };

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute, private service: ApiService, private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService, private router: Router, private mixpanelService: MixpanelService) { }

  ngOnInit() {
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];
      this.getAdvertiserSummary();
    });
  }

  getBaseData(result: any) {
    this.advertiser = result;
    if (this.advertiser.tags) {
      this.tagCount = this.advertiser.tags.length;
    }
    if (!this.advertiser.logoImage) {
      this.advertiser['background_color'] = this.dataShare.getRandomColor();
    }
    if (this.advertiser) {
      this.dataShare.setStickyHeaderTitle({ 'page': 'channel', 'data': this.advertiser, 'name': 'Advertiser' });
      this.breadcrumbService.addBreadcrumb({ type: 'Advertiser Detail', label: this.advertiser.name, url: this.router.url });
    }
    this.advertiserLoaded = true;
  }
  
  getAdvertiserSummary() {
    this.summaryLoaded = false;
    this.filters['object_state__key__in'] = '';
    this.filters['lead__advertiser'] = this.id;
    let url = '';
    this.service.getCampaign(url,this.filters).subscribe(result => {
      this.advertiserSummaryData = result;
      this.summaryLoaded = true;
    });
  }

  toggleView(event) {
    this.expandTableView = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title) {
    this.mixpanelService.widgetUpdated(title, false, this.startTime, this.endTime);
  }

  ngOnDestroy() {
    this.routeSubscription.unsubscribe();
  }
}
