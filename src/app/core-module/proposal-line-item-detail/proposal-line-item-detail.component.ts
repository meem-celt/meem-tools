import { OnInit, OnDestroy, Component, ElementRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-proposal-line-item-detail',
  templateUrl: './proposal-line-item-detail.component.html',
  styleUrls: ['./proposal-line-item-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class ProposalLineItemDetailComponent implements OnInit, OnDestroy {
  @ViewChild('title', { static: false }) title: ElementRef;
  id: number;
  data: any;
  end = 3;
  expandMetaData = false;
  expandDeliveryStatus = false;
  expandTableView = false;
  header = "Proposal Line Item Targeting Summary";
  targetingData: any = {};
  page: string = DatatableConfig.PROPOSAL_LINE_ITEM_DETAIL;
  loaded = false;
  preset = 'proposalLineItemTargetingPreset';
  routeSubscription: Subscription;
  adServer: string;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };

  constructor(private route: ActivatedRoute,
    private router: Router,
    private breadcrumbService: BreadcrumbService,
    private dataShare: DataShareService) { }
    
  ngOnInit() {
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];
    });
  }
  
  getBaseData(result: any) {
    this.data = result;
    this.adServer = this.data?.server?.name;
    this.loaded = true;
    this.targetingData = this.data?.targetingJSON?.raw_response;

    if (this.data) {
      setTimeout(() => {
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': null, 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
          'filterKey': 'lineItem', 'iconHTML': 
          '<span class="icon3-proposal-line-item ic-24 w-color"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span><span class="path5"></span></span>'
        });
        this.breadcrumbService.addBreadcrumb({ type: 'Line Item Detail', label: this.data.name, url: this.router.url });
      }, 300);
    }
    this.data?.current_user_permission ? this.dataShare.setPermission(this.data.current_user_permission) : '';
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }

  toggleView(event) {
    this.expandTableView = event;
  }

  valueChangeDetect(event) {
    if (event) {
      this.targetingData = event;
    }
  }

  ngOnDestroy() {
    this.routeSubscription.unsubscribe();
  }
}
