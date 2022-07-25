import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-creatives-repository-detail',
  templateUrl: './creatives-repository-detail.component.html',
  styleUrls: ['./creatives-repository-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreativesRepositoryDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  constructor(
    route: ActivatedRoute,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    router: Router) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.page = DatatableConfig.CREATIVES_REPOSITORY_DETAIL;
    super.ngOnInit();
  }

  getBaseData(result: any) {
    this.data = result;
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({ 'page': 'summary', 'icon': 'icon3-ads', 'data': this.data, 'name': 'Creative', 'id': this.id });
      this.breadcrumbService.addBreadcrumb({ type: 'Creative Detail', label: this.data.name, url: this.router.url });
    }, 300);
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
