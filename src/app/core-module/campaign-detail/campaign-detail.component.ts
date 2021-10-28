import { Component, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Utility } from 'src/app/_helper/utils';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
    selector: 'app-campaign-detail',
    templateUrl: './campaign-detail.component.html',
    styleUrls: ['./campaign-detail.component.scss'],
    animations: [titleLoadingAnimation],
    host: {
        class: 'd-flex container-fluid'
    }
})
export class CampaignDetailComponent {
    @ViewChild('title') title: ElementRef;
    id: number;
    data: any;
    expandTableView = false;
    end = 3;
    expand = false;
    expandMetaData = false;
    expandDeliveryStatus = false;
    count = 0;
    metaData: any;
    page = DatatableConfig.CAMPAIGN_DETAIL;
    loaded = false;
    metaDataLoaded = false;
    Utility = Utility;

    goalClickId: number;
    goalPaneToggle = false;
    editButtonToggle: boolean;
    adServer = "Invidi";
    campaignTargetingData;
    targetingType = "campaign";
    isTargeting = true;

    dataSubscription: any;
    editButtonToggle = false;
    
    // Mixpanel
    startTime: number;
    endTime: number;

    constructor(private route: ActivatedRoute,
        private service: ApiService,
        private router: Router,
        private dataShare: DataShareService,
        private breadcrumbService: BreadcrumbService,
        private mixpanelService: MixpanelService,
        private preferences: PrefrencesService,
        private utilService: UtilsService) {
        this.route.params.subscribe(params => {
            this.id = params['id'];
            this.getBaseData();
            this.getMetaData();
        });

        this.dataShare.getToggleEditPaneState().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                this.editButtonToggle = result['isOpened'];
            }
        });

        this.dataShare.getGoalPane().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                this.goalPaneToggle = result['isOpened'];
                this.goalClickId = result['id'];
                if (result['isOpened']) {
                  document.querySelector("body").style.overflow = "hidden";
                } else {
                  document.querySelector("body").style.overflow = "auto";
                }
            }
        });

        this.dataShare.getToggleEditPaneState().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                this.editButtonToggle = result['isOpened'];
                if (result['isOpened']) {
                    document.querySelector("body").style.overflow = "hidden";
                } else {
                    document.querySelector("body").style.overflow = "auto";
                }
            }
        });
        this.dataShare.getToggleEditPaneState().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                this.editButtonToggle = result['isOpened'];
            }
        });
    }

    getBaseData() {
        let params = {};
        params['fields'] = 'id,name,adServer,object_state,lead,campaignOptions,widget_data';
        /* For Invidi Targeting */
        params['fields'] = params['fields'] + ',vpPriority,vpFrontLoad,vpOverrideGlobalContentTargeting,vpOverrideGlobalTagTargeting,vpOverrideGlobalGeoTargeting,vpOverrideGlobalFrequencyTargeting,vpOverrideGlobalTimeTargeting';
        params['depth'] = 2;
        this.dataSubscription = this.service.getCampaign(this.id.toString() + '/', params).subscribe(result => {
            this.data = result;
            this.campaignTargetingData = {
                'vpPriority': result['vpPriority'],
                'vpFrontLoad': result['vpFrontLoad'],
                'vpOverrideGlobalContentTargeting': result['vpOverrideGlobalContentTargeting'],
                'vpOverrideGlobalTagTargeting': result['vpOverrideGlobalTagTargeting'],
                'vpOverrideGlobalGeoTargeting': result['vpOverrideGlobalGeoTargeting'],
                'vpOverrideGlobalFrequencyTargeting': result['vpOverrideGlobalFrequencyTargeting'],
                'vpOverrideGlobalTimeTargeting': result['vpOverrideGlobalTimeTargeting']
            }
            this.loaded = true;
            setTimeout(() => {
                this.dataShare.setStickyHeaderTitle({
                    'page': 'summary', 'icon': 'icon2-campaign', 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
                    'filterKey': 'id'
                });
                this.breadcrumbService.addBreadcrumb({ type: 'Campaign Detail', label: this.data.name, url: this.router.url })
            }, 500);
        });
    }

    getMetaData() {
        this.startTime = new Date().getTime();
        const url = this.id.toString().concat('/get_meta/');
        this.service.getCampaign(url).subscribe(result => {
            this.metaData = result;
            this.metaDataLoaded = true;
            this.count = this.metaData.length;
            this.endTime = new Date().getTime();
            this.mixpanelWidgetEvent('Metadata');
        }, (error) => {
            this.metaData = [];
            this.metaDataLoaded = true;
            this.count = 0;
        });
    }

    reloadPage(event) {
        this.getBaseData();
        this.getMetaData();
    }

    setElementCount(count) {
        this.count = count;
    }

    reloadPage(event) {
        this.getBaseData();
        this.getMetaData();
    }
    
    // Function for Mixpanel Tracking
    mixpanelWidgetEvent(title) {
        this.mixpanelService.widgetUpdated(title, this.expandMetaData, this.startTime, this.endTime);
    }

    ngOnDestroy() {
        this.dataSubscription.unsubscribe();
    }
}
