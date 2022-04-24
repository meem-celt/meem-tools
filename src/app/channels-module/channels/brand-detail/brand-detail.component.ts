import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription } from 'rxjs';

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
  count: any;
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
  configs: any;
  componentName = "BrandDetailComponent";
  dataSubscription: Subscription;
  reloadSubscription: Subscription;
  routeSub: Subscription;
  componentSub: Subscription;
  editButtonToggle = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShare: DataShareService, private changeDetector : ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService, private router: Router,
    private mixpanelService: MixpanelService, private utilsService: UtilsService) { 
  }

  ngOnInit() {
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      if (this.componentName) {
       this.componentSub = this.service.getComponentConfig(this.componentName).subscribe(configs => {
          if(configs.length>0 && configs[0].config.hasOwnProperty('url') && configs[0].config.hasOwnProperty('dataDict')){
            this.configs = configs[0].config;
            this.getBrand(configs[0].config);
          }
        });
      }
      this.getBrandSummary();
    });
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
          this.editButtonToggle = result['isOpened'];
      }
    });
  }

  getBrand(configs: any) {
    this.startTime = new Date().getTime();
    this.count = 0;
    let metaData: any;
    this.brandLoaded = false;
    if (this.configs) {
      this.dataSubscription = this.service.getChannelsBrandMetaDataById(this.id, this.service.toQueryParams(configs.url)).subscribe(data => {
        this.brand = data;
        if (this.brand.tags) {
          this.tagCount = this.brand.tags.length;
        }
        if (!this.brand.logoImage) {
          this.brand['background_color'] = this.dataShare.getRandomColor();
        }
        this.changeDetector.detectChanges();
        if (this.brand) {
          this.dataShare.setStickyHeaderTitle({ 'page': 'channel', 'data': this.brand, 'name': 'Brand' });
          (this.brand?.current_user_permission) ? this.dataShare.setPermission(this.brand.current_user_permission) : '';
          this.breadcrumbService.addBreadcrumb({ type: 'Brand Detail', label: this.brand.name, url: this.router.url });
        }
        this.brandLoaded = true;
        [metaData, this.count] = this.utilsService.getMetaDataConfigsFormat(configs, this.brand);
        this.brandMetaData = metaData;
        this.end = this.count > 3 ? 5 : 2;
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent('Metadata');
      }, error => {
        this.brandMetaData = [];
      });
    }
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
    this.getBrand(this.configs);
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