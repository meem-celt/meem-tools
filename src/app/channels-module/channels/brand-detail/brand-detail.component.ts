import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-brand-detail',
  templateUrl: './brand-detail.component.html',
  styleUrls: ['./brand-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
})
export class BrandDetailComponent implements OnInit {
  id: string;
  brand;
  brandMetaData = [];
  brandSummaryData;
  page = DatatableConfig.BRAND;
  expandTableView = false;
  end = 5;
  count = 0;
  field = 'brand__id';
  expandRevenue: boolean = false;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  brandLoaded = false;
  revenueLoaded = false;
  summaryLoaded = false;
  metaDataParams = { 'fields': 'id,name,logoImage,tags,object_state', 'depth': '1' };
  channelsMetaParams = { 'fields': 'advertiser,salesPerson', 'depth': '1' };

  dataSubscription: any;
  editButtonToggle = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShare: DataShareService, private changeDetector : ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService, private router: Router,
    private mixpanelService: MixpanelService) { 
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = params['id'];
      this.getBrand();
      this.getBrandSummary();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
          this.editButtonToggle = result['isOpened'];
      }
    });
  }

  getBrand() {
    this.startTime = new Date().getTime();
    this.count = 0;
    this.brandMetaData = [];
    this.brandLoaded = false;
    this.dataSubscription = this.service.getChannelsBrandMetaDataById(this.id,this.service.toQueryParams(this.metaDataParams)).subscribe(data => {
      this.brand = data;
      if(this.brand.tags) {
        this.tagCount = this.brand.tags.length;
      }
      if (!this.brand.logoImage) {
        this.brand['background_color'] = this.dataShare.getRandomColor();
      }
      this.changeDetector.detectChanges();
      if(this.brand) {
        this.dataShare.setStickyHeaderTitle({'page':'channel','data':this.brand, 'name':'Brand'});
        this.breadcrumbService.addBreadcrumb({type: 'Brand Detail', label: this.brand.name, url: this.router.url });
      }
    });

    this.service.getChannelsMetaData('brand', this.id, this.service.toQueryParams(this.channelsMetaParams)).subscribe(res => {
      this.brandLoaded = true;
      let metaDataKeys = Object.keys(res);
      for (let key of metaDataKeys) {
        this.brandMetaData.push({ name: key.split(/(?=[A-O,Q-Z])/).join(' '), value: res[key] });
        this.count++;
      }
      this.end = this.count > 3 ? 5 : 2;
      this.end = this.count > 3 ? 5 : 2;
      this.endTime = new Date().getTime();
    }, error => {
    this.brandMetaData = [];
    });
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

  reloadPage(event) {
    this.getBrand();
    this.getBrandSummary();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title) {
    this.mixpanelService.widgetUpdated(title, false, this.startTime, this.endTime);
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
  }
}