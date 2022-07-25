import { Component, ChangeDetectorRef, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-line-item-detail',
  templateUrl: './line-item-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LineItemDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  constructor(route: ActivatedRoute,
    router: Router,
    private breadcrumbService: BreadcrumbService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private pageConfig: PageComponentActionsService) {
    super(route, router);
  }

  ngOnInit(): void {
    this.preset = 'LineItemTargetingPreset';
    this.page = DatatableConfig.LINE_ITEM_DETAIL;
    super.ngOnInit();
  }
  
  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.targetingData = this.data?.lineItemDetails;
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({
        'page': 'summary', 'icon': 'icon2-line-item', 'data': this.data, 'id': this.id,
        'filterKey': 'lineItem',content_type_id:this.data['content_type_id']
      });
      this.breadcrumbService.addBreadcrumb({ type: 'Line Item Detail', label: this.data.name, url: this.router.url });
    }, 300);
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
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
