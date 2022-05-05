import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { DataShareService } from '../../_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { WizardService } from 'src/app/shared-module/wizard/_service/wizard.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Utility } from 'src/app/_helper/utils';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-line-item-detail',
  templateUrl: './line-item-detail.component.html',
  styleUrls: ['./line-item-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LineItemDetailComponent implements OnInit, OnDestroy {
  id: number;
  data: any;
  end = 3;
  count: number;
  liOptionsCount: number;
  expand = false;
  expandMetaData = false;
  expandDeliveryStatus = false;
  isSubmitted: boolean = false;
  expandTableView = false;
  data_dict: {};
  header = "Line Item Targeting Summary";
  formData: any;
  lineItemDetails: any = {};
  page: string;
  counter = 1;
  @ViewChild('title', { static: false }) title: ElementRef;
  loaded = false;
  metaDataLoaded = false;
  preset = 'LineItemTargetingPreset';
  dataSubscription: Subscription;
  routeSubscription: Subscription;
  pageReloadSubscription: Subscription;
  summaryData;
  isTargeting;
  Utility = Utility;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true,
    mixPanelExpanded: false
  };

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private breadcrumbService: BreadcrumbService,
    private wizardService: WizardService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private pageConfig: PageComponentActionsService,
    private mixpanelService: MixpanelService) {
  }

  ngOnInit() {
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];

      if (this.id) {
        this.getData();
        this.getLineItemDetails();
      }
    });
    
    this.pageReloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result && this.id) {
        this.getData();
        this.getLineItemDetails();
        this.counter++;
      }
    });

    this.dataShare.getTabChanged().subscribe(result => {
      if(result) {
        this.getLineItemDetails();
      }
    });
    this.wizardService.getSubmitted().subscribe(result => {
      this.isSubmitted = result;
    })
    this.dataShare.getWizardState().subscribe(result => {
      if (result['open'] === false && result['type'] === 'lineItemWizard' && result['id'] !== null && this.isSubmitted) {
        setTimeout(() => {
          this.dataShare.toggleWizardState({ 'open': false, 'id': null, 'item': '', 'createAnother': true, 'customDisplayData': false });
        }, 500);
      }
    })
    this.page = DatatableConfig.LINE_ITEM_DETAIL;
    document.documentElement.style.setProperty('--cards-columns-count', '4');
  }

  getLineItemDetails() {
    if (this.id) {
      this.service.getTargetingTabLineItemDetails(this.id).subscribe(results => {
        if (results && results.lineItemDetails) {
          this.lineItemDetails = results.lineItemDetails;
        }
      });
    }
  }
  
  getData() {
    this.dataSubscription = this.service.getLineItemCaptionData(this.id).subscribe(result => {
      this.data = result;
      this.loaded = true;
      (this.data?.current_user_permission) ? this.dataShare.setPermission(this.data.current_user_permission) : '';
      this.pageConfig.getPageComponentActions().subscribe(pageConfigs => {
        if (this.data['lineitem_type']) {
          const isDisableTargeting = pageConfigs.findIndex(el => el.name === (this.data['lineitem_type'].toLowerCase()).concat('LineItemDisableTargeting'));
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
      });
      this.changeDetector.detectChanges();

      if (this.data) {
        setTimeout(() => {
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': 'icon2-line-item', 'data': this.data, 'id': this.id,
            'filterKey': 'lineItem',content_type_id:this.data['content_type_id']
          });
        }, 300);
      }
      this.breadcrumbService.addBreadcrumb({ type: 'Line Item Detail', label: this.data.name, url: this.router.url })

    });
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }
  setElementCount(count) {
    this.count = count;
  }
  toggleView(event) {
    this.expandTableView = event;
  }
  expandView() {
    this.expand = !this.expand;
  }

  valueChangeDetect(event) {
    if (event) {
      this.summaryData = event;
      this.counter++;
    }
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
    this.routeSubscription.unsubscribe();
    this.pageReloadSubscription.unsubscribe();
  }
}
