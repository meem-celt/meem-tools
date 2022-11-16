import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';
import { FormUtilService } from 'src/app/_services/form-util.service';

@Component({
  selector: 'app-ad-detail',
  templateUrl: './ad-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class:'d-flex container-fluid'
  }
})
export class AdDetailComponent extends DetailPageComponent implements OnInit {
  constructor(
    public route: ActivatedRoute,
    public router: Router,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private formUtilService: FormUtilService) {
      super(route, router);
  }

  ngOnInit(): void {
    this.page = DatatableConfig.AD_DETAIL;
    super.ngOnInit();
  }

  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({
        'page': 'summary', 'icon': 'icon2-creatives', 'data': this.data, 'id': this.id,
      });
      this.breadcrumbService.addBreadcrumb({ type: 'Ad Detail', label: this.data.name, url: this.router.url });
    }, 300);
  }

  openModal() {
    this.formUtilService.setCreateEntityForm({ type: 'creativesNewModal' }, false, {}, {});
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
