import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-agency-detail',
  templateUrl: './agency-detail.component.html',
  styleUrls: ['./agency-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
})
export class AgencyDetailComponent implements OnInit {
  id: string;
  agency;
  agencyMetaData = [];
  agencySummaryData;
  page = DatatableConfig.AGENCY;
  expandTableView = false;
  end = 5;
  count = 0;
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
  metaDataParams = { 'fields': 'id,name,logoImage,tags,object_state', 'depth': '1' };
  channelsMetaParams = { 'fields': 'masterAgency', 'depth': '1' };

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
    this.dataShare.setStickyHeaderTitle("AGENCY");
    this.route.params.subscribe(params => {
      this.id = params['id'];
      this.getAgency();
      this.getAgencySummary();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
          this.editButtonToggle = result['isOpened'];
      }
    });
  }

  getAgency() {
    this.startTime = new Date().getTime();
    this.agencyLoaded = false;
    this.count = 0;
    this.agencyMetaData = [];
    this.dataSubscription = this.service.getChannelsAgencyMetaDataById(this.id,this.service.toQueryParams(this.metaDataParams)).subscribe(data => {
      this.agency = data;
      if(this.agency.tags) {
        this.tagCount = this.agency.tags.length;
      }
      if (!this.agency.logoImage) {
        this.agency['background_color'] = this.dataShare.getRandomColor();
      }
      this.changeDetector.detectChanges();
      if(this.agency) {
        this.dataShare.setStickyHeaderTitle({'page':'channel','data':this.agency, 'name':'Agency'});
        this.breadcrumbService.addBreadcrumb({type: 'Agency Detail', label: this.agency.name, url: this.router.url });
      }
    });

    this.service.getChannelsMetaData('agency', this.id, this.service.toQueryParams(this.channelsMetaParams)).subscribe(res => {
      this.agencyLoaded = true;
      let metaDataKeys = Object.keys(res);
      for (let key of metaDataKeys) {
        this.agencyMetaData.push({ name: key.split(/(?=[A-O,Q-Z])/).join(' '), value: res[key] });
        this.count++;
      }
      this.end = this.count > 3 ? 5 : 2;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent('Metadata');
    }, error => {
    this.agencyMetaData = [];
    });
  }

  getAgencySummary() {
    this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead__agency'] = this.id;
    this.service.getCampaignSummary(this.filters).subscribe(result => {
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

  reloadPage(event) {
    this.getAgency();
    this.getAgencySummary();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title) {
    this.mixpanelService.widgetUpdated(title, false, this.startTime, this.endTime);
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
  }
}