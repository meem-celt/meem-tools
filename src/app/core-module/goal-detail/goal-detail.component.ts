import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class:'d-flex container-fluid'
  }
})
export class GoalDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  constructor(route: ActivatedRoute, router: Router, 
    private dataShare: DataShareService, 
    private breadcrumbService: BreadcrumbService, 
    public cdr : ChangeDetectorRef,
    private utilsService : UtilsService) { 
    super(route, router);
  }

  ngOnInit(): void {
    super.ngOnInit();
  }

  async getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.adServer = this.data?.server?.name;
    this.page = 'goalTargeting' + (this.adServer !== 'DFP' ? ('_' + this.adServer + 'Goals') : '');
    this.dataShare.setPermission(this.data.current_user_permission);
    this.targetingData = await this.utilsService.getTargetingData(this.adServer, this.id, this.data);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({ 
        'page': 'summary', 'icon': 'icon2-goals', 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
        'filterKey': 'lineItem__campaignadtarget'
      });
      this.breadcrumbService.addBreadcrumb({ type: 'Goal Detail', label: this.data.name, url: this.router.url });
    }, 300);
    let noTargetingServers = await this.utilsService.getNoTargetingServers();
    this.isTargeting = !noTargetingServers.includes(this.adServer);
    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
