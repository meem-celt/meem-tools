import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class:'d-flex container-fluid'
 } 
})
export class GoalDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  constructor(route: ActivatedRoute, router: Router, 
    private dataShare: DataShareService, 
    private breadcrumbService: BreadcrumbService, 
    private pageConfig : PageComponentActionsService,
    private utilsService : UtilsService) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.page = 'goalTargeting';
    super.ngOnInit();
  }

  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.adServer = this.data?.server?.name;
    this.targetingData = this.data['targetingJSON'];
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({ 
        'page': 'summary', 'icon': 'icon2-goals', 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
        'filterKey': 'lineItem__campaignadtarget'
      });
      this.breadcrumbService.addBreadcrumb({ type: 'Goal Detail', label: this.data.name, url: this.router.url });
    }, 300);
    this.pageConfig.getPageComponentActions().subscribe({ next: async result => {
      if (this.adServer) {
        let noTargetingServers = await this.utilsService.getNoTargetingServers();
        this.isTargeting = !noTargetingServers.includes(this.adServer);
      } else {
        this.isTargeting = true;
      }
    }, error: () => {
      this.isTargeting = false;
    }});
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
