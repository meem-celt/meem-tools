import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
    selector: 'app-proposal-detail',
    templateUrl: './proposal-detail.component.html',
    styleUrls: ['./../../shared-module/detail-page/detail-page.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    animations: [titleLoadingAnimation],
    host: {
        class: 'd-flex container-fluid'
    }
})

export class ProposalDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
    constructor(route: ActivatedRoute,
        router: Router,
        private dataShare: DataShareService,
        private breadcrumbService: BreadcrumbService) {
        super(route, router);
    }

    ngOnInit(): void {
        this.page = DatatableConfig.PROPOSAL_DETAIL;
        super.ngOnInit();
    }

    getBaseData(result: any) {
        this.data = result;
        this.loaded = true;
        this.dataShare.setPermission(this.data.current_user_permission);
        setTimeout(() => {
            this.dataShare.setStickyHeaderTitle({
                'page': 'summary', 'icon': null, 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
                'filterKey': 'id', 'iconHTML': 
                '<span class="icon3-proposal ic-24 w-color"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span></span>'
            });
            this.breadcrumbService.addBreadcrumb({ type: 'Proposal Detail', label: this.data.name, url: this.router.url });
        }, 300);
    }

    ngOnDestroy(): void {
      this.routeSubscription.unsubscribe();
    }
}
