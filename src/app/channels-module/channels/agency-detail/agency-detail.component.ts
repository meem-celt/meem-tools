import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-agency-detail',
  templateUrl: './agency-detail.component.html',
  styleUrls: ['./agency-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
})
export class AgencyDetailComponent implements OnInit, OnDestroy {
  id: string;
  agency;
  agencyMetaData = [];
  agencySummaryData;
  page = DatatableConfig.AGENCY;
  expandTableView = false;
  end = 5;
  count: any;
  field = 'agency__id';
  expandRevenue: boolean = false;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  agencyLoaded = false;
  revenueLoaded = false;
  summaryLoaded = false;
  configs: any;
  componentName = "AgencyDetailComponent";
  dataSubscription: Subscription;
  reloadSubscription: Subscription;
  routeSubscription: Subscription;
  componentSubscription: Subscription;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShare: DataShareService, private changeDetector : ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService, private router: Router,
    private mixpanelService: MixpanelService, private utilsService: UtilsService) {
     }
  ngOnInit() {
    this.dataShare.setStickyHeaderTitle("AGENCY");
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];
      if (this.componentName) {
        this.componentSubscription = this.service.getComponentConfig(this.componentName).subscribe(configs => {
          if(configs.length>0 && configs[0].config.hasOwnProperty('url') && configs[0].config.hasOwnProperty('dataDict')){
            this.configs = configs[0].config;
            this.getAgency(configs[0].config);
          }
        });
      }
      this.getAgencySummary();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result) {
        this.getAgency(this.configs);
        this.getAgencySummary();
      }
    });
  }

  getAgency(configs: any) {
    this.startTime = new Date().getTime();
    this.agencyLoaded = false;
    this.count = 0;
    let metaData: any;
    if (this.configs) {
      this.dataSubscription = this.service.getChannelsAgencyMetaDataById(this.id, this.service.toQueryParams(configs.url)).subscribe(data => {
        this.agency = data;
        if (this.agency.tags) {
          this.tagCount = this.agency.tags.length;
        }
        if (!this.agency.logoImage) {
          this.agency['background_color'] = this.dataShare.getRandomColor();
        }
        this.changeDetector.detectChanges();
        if (this.agency) {
          this.dataShare.setStickyHeaderTitle({ 'page': 'channel', 'data': this.agency, 'name': 'Agency' });
          this.breadcrumbService.addBreadcrumb({ type: 'Agency Detail', label: this.agency.name, url: this.router.url });
        }
        this.agencyLoaded = true;
        [metaData, this.count] = this.utilsService.getMetaDataConfigsFormat(configs, this.agency);
        this.agencyMetaData = metaData;
        this.end = this.count > 3 ? 5 : 2;
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent('Metadata');
      }, error => {
        this.agencyMetaData = [];
      });
    }
  }

  getAgencySummary() {
    this.filters['object_state__key__in'] = '';
    this.filters['lead__agency'] = this.id;
    let url = '';
    this.service.getCampaign(url).subscribe(result => {
      this.agencySummaryData = result;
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
    this.dataSubscription.unsubscribe();
    this.reloadSubscription.unsubscribe();
    this.componentSubscription.unsubscribe();
  }
}
