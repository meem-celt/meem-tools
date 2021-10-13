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

export class ProposalDetailComponent {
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

    dataSubscription: any;
    Utility = Utility;

    constructor(private route: ActivatedRoute,
        private service: ApiService,
        private router: Router,
        private dataShare: DataShareService,
        private preferences: PrefrencesService,
        private utilService: UtilsService,
        private breadcrumbService: BreadcrumbService) {
        this.route.params.subscribe(params => {
            this.id = params['id'];
            this.getBaseData();
            this.getMetaData();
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

        this.service.getCampaignORProposalPushStatus('proposal', this.id).toPromise().then((pushData) => {
            if (pushData) {
                this.preferences.getPreferences().subscribe(result => {
                    if (result) {
                        pushData.adServers = pushData.adServers.filter(el => el !== 'Fixed');
                        let adServerConfig = result[result.findIndex(x => x['name'] === "adserver_details_config")]['value'];
                        let adServerIds = '';

                        if (pushData.adServers.length > 0) {
                            if (pushData.adServers.length > 1) {
                                adServerIds = pushData.adServers.map(el => {
                                    if (adServerConfig[el.replace(/\s/g, "").toLowerCase()]) {
                                    return adServerConfig[el.replace(/\s/g, "").toLowerCase()].id;
                                    }
                                }).join();
                            } else {
                                let server = (pushData.adServers[0].replace(/\s/g, "")).toLowerCase();
                                adServerIds = adServerConfig[server].id;
                            }

                            this.service.getProposal(this.id + '/validate_proposal_for_push', { adserver_ids: adServerIds }).toPromise().then((res) => {
                                if (res && res['warnings'] && res['warnings'].length > 0) {
                                    if (res['errors']) {
                                        delete res['errors'];
                                    }
                        
                                    this.utilService.setErrors(res);
                                }
                            });
                        }
                    }
                });
            }
        });
    }

    getBaseData() {
        let params = {};
        params['fields'] = 'id,name,object_state,lead__advertiser,lead__brand,proposalOptions,widget_data';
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
                this.breadcrumbService.addBreadcrumb({ type: 'Proposal Detail', label: this.data.name, url: this.router.url })
            }, 500);
        });
    }

    getMetaData() {
        const url = this.id.toString().concat('/get_meta/');
        this.service.getProposal(url, {}).subscribe(result => {
            this.metaData = result;
            this.metaDataLoaded = true;
            this.count = this.metaData.length;
        }, (error) => {
            this.metaData = [];
            this.metaDataLoaded = true;
            this.count = 0;
        });
    }

    setElementCount(count) {
        this.count = count;
    }

    reloadPage(event) {
        this.getBaseData();
        this.getMetaData();
    }

    ngOnDestroy() {
        this.dataSubscription.unsubscribe();
    }

}
