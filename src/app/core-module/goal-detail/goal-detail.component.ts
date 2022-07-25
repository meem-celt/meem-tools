import { Component, ChangeDetectorRef, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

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
  constructor(route: ActivatedRoute, router: Router, private dataShare: DataShareService, 
    private cdr: ChangeDetectorRef, private breadcrumbService: BreadcrumbService, 
    private pageConfig : PageComponentActionsService) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.page = 'goalTargeting';
    super.ngOnInit();
  }

  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.optionsCount = this.data['goalOptions'].length;
    this.adServer = this.data['server']['name'];
    this.targetingData = this.data['targetingJSON'];
    this.dataShare.setPermission(this.data.current_user_permission);
    setTimeout(() => {
      this.dataShare.setStickyHeaderTitle({ 
        'page': 'summary', 'icon': 'icon2-goals', 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
        'filterKey': 'lineItem__campaignadtarget'
      });
      this.breadcrumbService.addBreadcrumb({ type: 'Goal Detail', label: this.data.name, url: this.router.url });
    }, 300);
    this.pageConfig.getPageComponentActions().subscribe(result => {
      if (this.adServer) {
        const isDisableTargeting = result.findIndex(el => el.name === (this.adServer.toLowerCase()).concat('GoalDisableTargeting'));
        if (isDisableTargeting > -1) {
          this.isTargeting = false;
        } else {
          this.isTargeting = true;
        }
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
