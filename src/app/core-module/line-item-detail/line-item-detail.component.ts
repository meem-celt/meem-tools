import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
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
export class LineItemDetailComponent implements OnInit {
  id: number;
  data: any;
  end = 3;
  count: number;
  liOptionsCount: number;
  expand = false;
  expandMetaData = false;
  expandDeliveryStatus = false;
  addButtonToggle: boolean;
  editButtonToggle: boolean;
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
  goalPaneToggle: boolean;
  goalClickId: number;
  Utility = Utility;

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
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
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

  ngOnInit() {
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];

      if (this.id) {
        this.getData();
        this.getMetaData();
        this.getLineItemDetails();
      }
    });
    this.pageReloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result && this.id) {
        this.getData();
        this.getMetaData();
        this.getLineItemDetails();
        this.counter++;
      }
    });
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
      // if(this.data.lineItemOptions) {
      //   this.liOptionsCount = result.lineItemOptions.split(", ").length;
      //   this.data.lineItemOptions = result.lineItemOptions.split(", ");
      // }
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
      // this.liOptionsCount = result.lineItemOptions ? result.lineItemOptions.value.split(", ").length : 0;

    });
  }

  getMetaData() {
    this.startTime = new Date().getTime();
    this.service.getLeadLineItemPaneMetadataDetail(this.id).subscribe(result => {
      this.data_dict = result;
      this.metaDataLoaded = true;
      this.count = Object.keys(this.data_dict).length;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent('MetaData');
    },
      error => { this.data_dict = []; }
    );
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
      // this.getLineItemDetails();
      this.counter++;
    }
  }

  reloadPage(event) {
    if(event) {
      this.getData();
      this.getMetaData();
      this.getLineItemDetails();
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title: string) {
    this.mixpanelService.widgetUpdated(title, false, this.startTime, this.endTime);
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
    this.routeSubscription.unsubscribe();
    this.pageReloadSubscription.unsubscribe();
  }
}
