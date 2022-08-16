import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
    selector: 'app-campaign-detail',
    templateUrl: './campaign-detail.component.html',
    styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    animations: [titleLoadingAnimation],
    host: {
        class: 'd-flex container-fluid'
    }
})
export class CampaignDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
    constructor(route: ActivatedRoute,
        router: Router,
        private dataShare: DataShareService,
        private breadcrumbService: BreadcrumbService) {
        super(route, router);
    }

    ngOnInit(): void {
        this.page = DatatableConfig.CAMPAIGN_DETAIL;
        super.ngOnInit();
    }

    getBaseData(result: any) {
        console.log(result);
        this.data = result;
        this.loaded = true;
        this.dataShare.setPermission(this.data.current_user_permission);
        setTimeout(() => {
            this.dataShare.setStickyHeaderTitle({
                'page': 'summary', 'icon': 'icon2-campaign', 'data': this.data, 'id': this.id, 'widgetStatus': this.data.widget_data,
                'filterKey': 'id'
            });
            this.breadcrumbService.addBreadcrumb({ type: 'Campaign Detail', label: this.data.name, url: this.router.url });
        }, 300);
    }

    ngOnDestroy(): void {
        this.routeSubscription.unsubscribe();
    }
}
