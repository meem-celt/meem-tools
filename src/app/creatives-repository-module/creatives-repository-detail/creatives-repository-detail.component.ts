import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-creatives-repository-detail',
  templateUrl: './creatives-repository-detail.component.html',
  styleUrls: ['./creatives-repository-detail.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreativesRepositoryDetailComponent implements OnInit {
  id: string;
  creative;
  creativeMetaData = [];
  page = DatatableConfig.CREATIVES_REPOSITORY_DETAIL;
  expandTableView = false;
  end = 5;
  count: any;
  tagEnd = 3;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  creativeLoaded = false;
  configs: any;
  componentName = "CreativesDetailComponent";
  expandMetaData = false;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };
  editButtonToggle = false;
  reloadPageSubscription: Subscription;
  Utility = Utility;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private route: ActivatedRoute,
    private service: ApiService,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router,
    private mixpanelService: MixpanelService,
    private utilsService: UtilsService
    ) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = params['id'];
      if (this.componentName) {
        this.service.getComponentConfig(this.componentName).subscribe(configs => {
          if (configs.length > 0 && configs[0].config.hasOwnProperty('url') && configs[0].config.hasOwnProperty('dataDict')) {
            this.configs = configs[0].config;
            this.getCreative(configs[0].config);
          }
        });
      }
    });
    this.reloadPageSubscription = this.dataShare.getPageReload().subscribe(result => {
      this.getCreative(this.configs);
    });
  }

  getCreative(configs: any) {
    this.startTime = new Date().getTime();
    this.count = 0;
    let metaData: any;
    this.creativeLoaded = false;
    if (this.configs) {
      this.service.getCreative(this.id).subscribe(data => {
        if(data) {
          this.creative = data;
          this.dataShare.setStickyHeaderTitle({ 'page': 'summary', 'icon': 'icon3-ads', 'data': this.creative, 'name': 'Creative', 'id': this.id });
          (this.creative?.current_user_permission) ? this.dataShare.setPermission(this.creative.current_user_permission) : '';
          this.breadcrumbService.addBreadcrumb({ type: 'Creative Detail', label: this.creative.name, url: this.router.url });
        }
        this.creativeLoaded = true;
        [metaData, this.count] = this.utilsService.getMetaDataConfigsFormat(configs, this.creative);
        this.creativeMetaData = metaData;
        this.end = this.count > 3 ? 5 : 2;
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent('Metadata');
      }, error => {
        this.creativeMetaData = [];
      });
    }
  }

  toggleView(event) {
    this.expandTableView = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  reloadPage(event) {
    this.getCreative(this.configs);
  }

  mixpanelWidgetEvent(title) {
    this.mixpanelService.widgetUpdated(title, false, this.startTime, this.endTime);
  }
}