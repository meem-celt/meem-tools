import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LeadDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  summaryHidden: boolean;
  tabConfg: any;
  
  constructor(route: ActivatedRoute,
    router: Router,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private utilService: UtilsService) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.dataShare.toggleCampaignPushAdServerStatus(false);
    super.ngOnInit();
  }

  getBaseData(result: any) {
    this.data = result;
    let page = DatatableConfig.LEAD_DETAILS;
    if (this.tabConfg && Object.keys(this.tabConfg).length) {
      for (let i = 0; i < Object.keys(this.tabConfg).length; i++) {
        let key = Object.keys(this.tabConfg)[i];
        let condition = true;
        for (let j = 0; j < this.tabConfg[key].length; j++) {
          let config = this.tabConfg[key][j];
          let value = this.utilService.getValueFromInfiniteDepth(config.key, this.data);
          if (config?.value) {
            if (!config.value.includes(value)) {
              condition = false;
              break;
            }
          } else {
            if (!value) {
              condition = false;
              break;
            }
          }
        }
        if (condition) {
          page = key;
          break;
        }
      }
    }
    this.page = page;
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
