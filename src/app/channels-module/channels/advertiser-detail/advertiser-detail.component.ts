import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
})
export class AdvertiserDetailComponent implements OnInit {
  id: string;
  advertiser;
  advertiserMetaData = [];
  advertiserSummaryData;
  page = DatatableConfig.ADVERTISER;
  expandTableView = false;
  field = 'advertiser__id';
  expandRevenue: boolean = false;
  end = 2;
  count = 0;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  advertiserLoaded = false;
  revenueLoaded = false;
  summaryLoaded = false;
  metaDataParams = { 'fields': 'id,name,logoImage,tags,object_state', 'depth': '1' };
  channelsMetaParams = { 'fields': 'advertiserType,vertical,salesPersons', 'depth': '2' };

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
      this.getAdvertiser();
      this.getAdvertiserSummary();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
          this.editButtonToggle = result['isOpened'];
      }
    });
  }

  getAdvertiser() {
    this.startTime = new Date().getTime();
    this.advertiserLoaded = false;
    this.advertiserMetaData = [];
    this.count = 0;
    this.dataSubscription = this.service.getChannelsAdverstiserMetaDataById(this.id,this.service.toQueryParams(this.metaDataParams)).subscribe(data => {
      this.advertiser = data;
      if(this.advertiser.tags) {
        this.tagCount = this.advertiser.tags.length;
      }
      if (!this.advertiser.logoImage) {
        this.advertiser['background_color'] = this.dataShare.getRandomColor();
      }
      this.changeDetector.detectChanges();
      if(this.advertiser) {
        this.dataShare.setStickyHeaderTitle({'page':'channel','data':this.advertiser, 'name':'Advertiser'});
        this.breadcrumbService.addBreadcrumb({type: 'Advertiser Detail', label: this.advertiser.name, url: this.router.url });
      }
    });

    this.service.getChannelsMetaData('advertiser', this.id, this.service.toQueryParams(this.channelsMetaParams)).subscribe(res => {
      this.advertiserLoaded = true;
      let metaDataKeys = Object.keys(res);
      for (let key of metaDataKeys) {
        if (key === 'salesPersons') {
          let name = null;
          if (res.hasOwnProperty(key) && res[key].length > 0 && res[key][0].hasOwnProperty('user')) {
            name = res[key].map(el => el.user.first_name).join(", ");
          }
          this.advertiserMetaData.push({ name: key.split(/(?=[A-O,Q-Z])/).join(' '), value: {'name' : name } });
        } else {
          this.advertiserMetaData.push({ name: key.split(/(?=[A-O,Q-Z])/).join(' '), value: res[key] });
        }
        this.count++;
      }
      this.end = this.count > 3 ? 5 : 2;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent('Metadata');
    }, error => {
    this.advertiserMetaData = [];
    });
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
    this.getAdvertiser();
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