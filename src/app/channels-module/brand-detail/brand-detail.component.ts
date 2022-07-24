import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-brand-detail',
  templateUrl: './brand-detail.component.html',
  styleUrls: ['./brand-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation]
})
export class BrandDetailComponent implements OnInit, OnDestroy {
  @ViewChild('title', { static: false }) title: ElementRef;
  id: string;
  brand;
  brandSummaryData;
  page = DatatableConfig.BRAND;
  expandTableView = false;
  field = 'brand__id';
  expandRevenue: boolean = false;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  brandLoaded = false;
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
      this.getBrandSummary();
    });
  }

  getBaseData(result: any) {
    this.brand = result;
    if (this.brand.tags) {
      this.tagCount = this.brand.tags.length;
    }
    if (!this.brand.logoImage) {
      this.brand['background_color'] = this.dataShare.getRandomColor();
    }
    if (this.brand) {
      this.dataShare.setStickyHeaderTitle({ 'page': 'channel', 'data': this.brand, 'name': 'Brand' });
      this.breadcrumbService.addBreadcrumb({ type: 'Brand Detail', label: this.brand.name, url: this.router.url });
    }
    this.brandLoaded = true;
  }

  getBrandSummary() {
    this.filters['object_state__key__in'] = '';
    this.filters['lead__brand'] = this.id;
    let url='';
    this.service.getCampaign(url,this.filters).subscribe(result => {
      this.brandSummaryData = result;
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
