import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Utility } from 'src/app/_helper/utils';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-campaign-detail',
    templateUrl: './campaign-detail.component.html',
    styleUrls: ['./campaign-detail.component.scss'],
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
    metaDataLoaded = false;
    Utility = Utility;
    adServer;
    campaignTargetingData;
    targetingType = "campaign";
    isTargeting = true;
    metaDataConfig = {
        templateRows: 3,
        isDetailPage: true,
        mixPanelExpanded: false
    };
    routeSubscription: Subscription;
    dataSubscription: Subscription;
    reloadSubscription: Subscription;
    
    // Mixpanel
    startTime: number;
    endTime: number;

    constructor(private route: ActivatedRoute,
        private service: ApiService,
        private router: Router,
        private dataShare: DataShareService,
        private breadcrumbService: BreadcrumbService) {
    }

    ngOnInit() {
        this.routeSubscription = this.route.params.subscribe(params => {
            this.id = params['id'];
            this.getBaseData();
        });

        this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
            if (result) {
                this.getBaseData();
            }
        });
    }

    getBaseData() {
        let params = {};
        params['show_all_fields'] = 'true';
        params['depth'] = 2;
        this.dataSubscription = this.service.getCampaign(this.id.toString() + '/', params).subscribe(result => {
            this.data = result;
            (this.data?.current_user_permission) ? this.dataShare.setPermission(this.data.current_user_permission) : '';
            this.adServer = result['adServer'] && result['adServer'][0];
            this.campaignTargetingData = result;
            this.loaded = true;
            setTimeout(() => {
                this.dataShare.setStickyHeaderTitle({
                    'page': 'summary', 'icon': 'icon2-campaign', 'data': this.data, 'id': this.id, 'widgetStatus': this.data.widget_data,
                    'filterKey': 'id'
                });
                this.breadcrumbService.addBreadcrumb({ type: 'Campaign Detail', label: this.data.name, url: this.router.url });
            }, 500);
        });
    }

    ngOnDestroy() {
        this.routeSubscription.unsubscribe();
        this.dataSubscription.unsubscribe();
        this.reloadSubscription.unsubscribe();
    }
}
