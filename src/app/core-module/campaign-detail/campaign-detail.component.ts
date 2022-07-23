import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-campaign-detail',
    templateUrl: './campaign-detail.component.html',
    styleUrls: ['./campaign-detail.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    animations: [titleLoadingAnimation],
    host: {
        class: 'd-flex container-fluid'
    }
})
export class CampaignDetailComponent implements OnInit, OnDestroy {
    @ViewChild('title') title: ElementRef;
    id: number;
    data: any;
    expandTableView = false;
    end = 3;
    expand = false;
    expandMetaData = false;
    expandDeliveryStatus = false;
    metaData: any;
    page = DatatableConfig.CAMPAIGN_DETAIL;
    loaded = false;
    metaDataConfig = {
        templateRows: 3,
        isDetailPage: true,
        mixPanelExpanded: false
    };
    routeSubscription: Subscription;
    
    // Mixpanel
    startTime: number;
    endTime: number;

    constructor(private route: ActivatedRoute,
        private router: Router,
        private dataShare: DataShareService,
        private breadcrumbService: BreadcrumbService) {
    }

    ngOnInit() {
        this.routeSubscription = this.route.params.subscribe(params => {
            this.id = params['id'];
        });
    }

    getBaseData(result: any) {
        this.data = result;
        (this.data?.current_user_permission) ? this.dataShare.setPermission(this.data.current_user_permission) : '';
        this.loaded = true;
        setTimeout(() => {
            this.dataShare.setStickyHeaderTitle({
                'page': 'summary', 'icon': 'icon2-campaign', 'data': this.data, 'id': this.id, 'widgetStatus': this.data.widget_data,
                'filterKey': 'id'
            });
            this.breadcrumbService.addBreadcrumb({ type: 'Campaign Detail', label: this.data.name, url: this.router.url });
        }, 500);
    }

    ngOnDestroy() {
        this.routeSubscription.unsubscribe();
    }
}
