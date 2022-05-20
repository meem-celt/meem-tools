import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
})
export class AdvertiserDetailComponent implements OnInit {
  id: string;
  advertiser: any;
  advertiserMetaData = [];
  advertiserSummaryData: any;
  page = DatatableConfig.ADVERTISER;
  expandTableView = false;
  field = 'advertiser__id';
  expandRevenue: boolean = false;
  end = 2;
  count: any;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  advertiserLoaded = false;
  revenueLoaded = false;
  summaryLoaded = false;
  componentName = "AdvertiserDetailComponent";
  dataSubscription: Subscription;
  reloadSubscription: Subscription;
  routeSub: Subscription;
  componentSub: Subscription;
  editButtonToggle = false;
  configs: any;
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShare: DataShareService, private changeDetector : ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService, private router: Router,
    private mixpanelService: MixpanelService,private utilsService: UtilsService) {
     }
  ngOnInit() {
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      if (this.componentName) {
        this.componentSub = this.service.getComponentConfig(this.componentName).subscribe(configs => {
          if(configs.length>0 && configs[0].config.hasOwnProperty('url') && configs[0].config.hasOwnProperty('dataDict')){
            this.configs = configs[0].config;
            this.getAdvertiser(configs[0].config);
          }
        })
      }
      this.getAdvertiserSummary();
    });
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
          this.editButtonToggle = result['isOpened'];
      }
    });
  }

  getAdvertiser(configs) {
    let metaData: any;
    this.startTime = new Date().getTime();
    this.advertiserLoaded = false;
    this.count = 0;
    if (this.configs) {
      this.dataSubscription = this.service.getChannelsAdverstiserMetaDataById(this.id, this.service.toQueryParams(configs.url)).subscribe(data => {
        this.advertiser = data;
        if (this.advertiser.tags) {
          this.tagCount = this.advertiser.tags.length;
        }
        if (!this.advertiser.logoImage) {
          this.advertiser['background_color'] = this.dataShare.getRandomColor();
        }
        this.changeDetector.detectChanges();
        if (this.advertiser) {
          this.dataShare.setStickyHeaderTitle({ 'page': 'channel', 'data': this.advertiser, 'name': 'Advertiser' });
          (this.advertiser?.current_user_permission) ? this.dataShare.setPermission(this.advertiser.current_user_permission) : '';
          this.breadcrumbService.addBreadcrumb({ type: 'Advertiser Detail', label: this.advertiser.name, url: this.router.url });
        }
        this.advertiserLoaded = true;
        [metaData, this.count] = this.utilsService.getMetaDataConfigsFormat(configs, this.advertiser);
        this.advertiserMetaData = metaData;
        this.end = this.count > 3 ? 5 : 2;
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent('Metadata');
      }, (error) => {
        this.advertiserMetaData = [];
      });
    }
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
  
  reloadPage(event) {
    this.getAdvertiser(this.configs);
    this.getAdvertiserSummary();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title) {
    this.mixpanelService.widgetUpdated(title, false, this.startTime, this.endTime);
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
  }
}