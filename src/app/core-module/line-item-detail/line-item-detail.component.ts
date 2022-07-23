import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-line-item-detail',
  templateUrl: './line-item-detail.component.html',
  styleUrls: ['./line-item-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LineItemDetailComponent implements OnInit, OnDestroy {
  @ViewChild('title', { static: false }) title: ElementRef;
  id: number;
  data: any;
  end = 3;
  count: number;
  liOptionsCount: number;
  expandMetaData = false;
  expandDeliveryStatus = false;
  expandTableView = false;
  data_dict: {};
  lineItemDetails: any = {};
  page: string;
  loaded = false;
  preset = 'LineItemTargetingPreset';
  routeSubscription: Subscription;
  isTargeting: boolean;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true,
    mixPanelExpanded: false
  };

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private breadcrumbService: BreadcrumbService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private pageConfig: PageComponentActionsService) {
  }

  ngOnInit() {
    this.page = DatatableConfig.LINE_ITEM_DETAIL;
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];
    });
  }
  
  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.data?.current_user_permission ? this.dataShare.setPermission(this.data.current_user_permission) : '';
    this.pageConfig.getPageComponentActions().subscribe(pageConfigs => {
      if (this.data['lineitem_type']) {
        const isDisableTargeting = pageConfigs.findIndex(el => el.name === (this.data['lineitem_type'].toLowerCase()).concat('LineItemDisableTargeting'));
        this.isTargeting = isDisableTargeting != -1;
      } else {
        this.isTargeting = true;
      }
    }, () => {
      this.isTargeting = false;
    }, () => {
      this.cdr.detectChanges();
    });

    if (this.data) {
      if (this.data.lineItemDetails) {
        this.lineItemDetails = this.data.lineItemDetails;
      }

      setTimeout(() => {
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': 'icon2-line-item', 'data': this.data, 'id': this.id,
          'filterKey': 'lineItem',content_type_id:this.data['content_type_id']
        });
        this.breadcrumbService.addBreadcrumb({ type: 'Line Item Detail', label: this.data.name, url: this.router.url });
      }, 300);
    }
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }

  toggleView(event) {
    this.expandTableView = event;
  }

  valueChangeDetect(event) {
    if (event) {
      this.lineItemDetails = event;
    }
  }

  ngOnDestroy() {
    this.routeSubscription.unsubscribe();
  }
}
