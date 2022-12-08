import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LeadDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  summaryHidden: boolean;
  
  constructor(route: ActivatedRoute,
    router: Router,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.dataShare.toggleCampaignPushAdServerStatus(false);
    this.page = DatatableConfig.LEAD_DETAILS;
    super.ngOnInit();
  }

  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({
        'page': 'summary', 'icon': 'icon2-leads', 'data': this.data, 'id': this.id,'widgetStatus' : this.data.leadStatusWidget,
        'filterKey': 'id'
      });
      this.breadcrumbService.addBreadcrumb({ type: 'Lead Detail', label: this.data.name, url: this.router.url });
    }, 300);
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
