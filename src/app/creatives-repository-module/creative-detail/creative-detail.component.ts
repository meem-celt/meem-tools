import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-creative-detail',
  templateUrl: './creative-detail.component.html',
  styleUrls: ['./creative-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreativeDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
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
    this.loaded = true;
    this.dataShare.setPermission(this.data.current_user_permission);
    let icon = ['video', 'image'].includes(this.data['type']['key']) ? 'icon2-image' : 'icon3-link';
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({ 'page': 'summary', 'icon': icon, 'data': this.data, 'name': 'Creative', 'id': this.id });
      this.breadcrumbService.addBreadcrumb({ type: 'Creative Detail', label: this.data.name, url: this.router.url });
    }, 300);
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
