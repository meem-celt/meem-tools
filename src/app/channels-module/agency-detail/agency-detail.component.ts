import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-agency-detail',
  templateUrl: './agency-detail.component.html',
  styleUrls: ['./agency-detail.component.scss'],
  animations: [titleLoadingAnimation]
})
export class AgencyDetailComponent implements OnInit, OnDestroy {
  @ViewChild('title', { static: false }) title: ElementRef;
  id: string;
  agency;
  agencySummaryData;
  page = DatatableConfig.AGENCY;
  expandTableView = false;
  field = 'agency__id';
  expandRevenue: boolean = false;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  agencyLoaded = false;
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
      this.getAgencySummary();
    });
  }

  getBaseData(result: any) {
    this.agency = result;
    if (this.agency.tags) {
      this.tagCount = this.agency.tags.length;
    }
    if (!this.agency.logoImage) {
      this.agency['background_color'] = this.dataShare.getRandomColor();
    }
    if (this.agency) {
      this.dataShare.setStickyHeaderTitle({ 'page': 'channel', 'data': this.agency, 'name': 'Agency' });
      this.breadcrumbService.addBreadcrumb({ type: 'Agency Detail', label: this.agency.name, url: this.router.url });
    }
    this.agencyLoaded = true;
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
  }
}
