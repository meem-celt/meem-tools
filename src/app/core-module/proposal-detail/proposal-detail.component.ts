import { Component, OnInit, OnDestroy, ElementRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-proposal-detail',
  templateUrl: './proposal-detail.component.html',
  styleUrls: ['./proposal-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
      class: 'd-flex container-fluid'
  }
})

export class ProposalDetailComponent implements OnInit, OnDestroy {
    @ViewChild('title') title: ElementRef;
    id: number;
    data: any;
    expandTableView = false;
    end = 3;
    expand = false;
    expandMetaData = false;
    expandDeliveryStatus = false;
    page = DatatableConfig.PROPOSAL_DETAIL;
    loaded = false;
    routeSubscription: Subscription;
    metaDataConfig = {
        templateRows: 3,
        isDetailPage: true,
        mixPanelExpanded: false
    };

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
        this.loaded = true;
        setTimeout(() => {
            this.dataShare.setStickyHeaderTitle({
                'page': 'summary', 'icon': null, 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
                'filterKey': 'id', 'iconHTML': 
                '<span class="icon3-proposal ic-24 w-color"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span></span>'
            });
            this.breadcrumbService.addBreadcrumb({ type: 'Proposal Detail', label: this.data.name, url: this.router.url });
            this.data?.current_user_permission ? this.dataShare.setPermission(this.data.current_user_permission) : '';
        }, 500);
    }

    ngOnDestroy() {
        this.routeSubscription.unsubscribe();
    }
}
