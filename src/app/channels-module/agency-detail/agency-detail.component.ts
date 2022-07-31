import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-agency-detail',
  templateUrl: './agency-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation]
})
export class AgencyDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  constructor(route: ActivatedRoute, private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService, router: Router) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.metaDataConfig = {
      templateColumns: 3,
      isDetailPage: true,
      column: true
    };
    this.page = DatatableConfig.AGENCY;
    super.ngOnInit();
  }

  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    if (this.data.tags) {
      this.optionsCount = this.data.tags.length;
    }
    if (!this.data.logoImage) {
      this.data['background_color'] = this.dataShare.getRandomColor();
    }
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({ 'page': 'channel', 'data': this.data, 'name': 'Agency' });
      this.breadcrumbService.addBreadcrumb({ type: 'Agency Detail', label: this.data.name, url: this.router.url });
    }, 300);
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
