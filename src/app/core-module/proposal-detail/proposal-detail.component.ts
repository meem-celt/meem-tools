import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-proposal-detail',
  templateUrl: './proposal-detail.component.html',
  styleUrls: ['./proposal-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
      class: 'd-flex container-fluid'
  }
})

export class ProposalDetailComponent implements OnInit {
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
    page = DatatableConfig.PROPOSAL_DETAIL;
    loaded = false;
    metaDataLoaded = false;

    goalClickId: number;
    goalPaneToggle = false;

    editButtonToggle = false;
    paneData: any;
    dataSubscription: any;
    Utility = Utility;
    metaDataConfig = {
        templateRows: 3,
        isDetailPage: true,
        mixPanelExpanded: false
    };

    constructor(private route: ActivatedRoute,
        private service: ApiService,
        private router: Router,
        private dataShare: DataShareService,
        private preferences: PrefrencesService,
        private utilService: UtilsService,
        private breadcrumbService: BreadcrumbService) {
        this.dataShare.getGoalPane().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                this.goalPaneToggle = result['isOpened'];
                this.goalClickId = result['id'];
                this.paneData = { 'permission': result['permission'] };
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
    }

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.id = params['id'];

            if (this.id) {
                this.getBaseData();
            }
        });
    }

    getBaseData() {
        let params = {};
        params['fields'] = 'id,name,object_state,lead__advertiser,lead__brand,lead__id,lead__name,proposalOptions,widget_data,content_type_id,content_type_name,current_user_permission';
        params['depth'] = 2;
        this.dataSubscription = this.service.getProposal(this.id.toString() + '/', params).subscribe(result => {
            this.data = result;
            this.loaded = true;
            setTimeout(() => {
                this.dataShare.setStickyHeaderTitle({
                    'page': 'summary', 'icon': null, 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
                    'filterKey': 'id', 'iconHTML': 
                    '<span class="icon3-proposal ic-24 w-color"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span></span>'
                });
                this.breadcrumbService.addBreadcrumb({ type: 'Proposal Detail', label: this.data.name, url: this.router.url });
                (this.data?.current_user_permission) ? this.dataShare.setPermission(this.data.current_user_permission) : '';
            }, 500);
        });
    }

    setElementCount(count) {
        this.count = count;
    }

    reloadPage(event) {
        this.getBaseData();
    }

    ngOnDestroy() {
        this.dataSubscription.unsubscribe();
    }

}
