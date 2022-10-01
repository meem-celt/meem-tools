import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-proposal-line-item-detail',
  templateUrl: './proposal-line-item-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class ProposalLineItemDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  constructor(route: ActivatedRoute,
    router: Router,
    private breadcrumbService: BreadcrumbService,
    private dataShare: DataShareService) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.page = DatatableConfig.PROPOSAL_LINE_ITEM_DETAIL;
    this.preset = 'proposalLineItemTargetingPreset';
    super.ngOnInit();
  }
  
  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.adServer = this.data?.server?.name;
    this.targetingData = this.data?.targetingJSON?.raw_response;
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({
        'page': 'summary', 'icon': null, 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
        'filterKey': 'lineItem', 'iconHTML': 
        '<span class="icon3-proposal-line-item ic-24 w-color"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span><span class="path5"></span></span>'
      });
      this.breadcrumbService.addBreadcrumb({ type: 'Line Item Detail', label: this.data.name, url: this.router.url });
    }, 300);
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
