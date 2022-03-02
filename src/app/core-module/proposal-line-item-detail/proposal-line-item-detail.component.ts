import { OnInit, ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-proposal-line-item-detail',
  templateUrl: './proposal-line-item-detail.component.html',
  styleUrls: ['./proposal-line-item-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class ProposalLineItemDetailComponent implements OnInit {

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
  header = "Proposal Line Item Targeting Summary";
  formData: any;
  targetingData: any = {};
  page: string = DatatableConfig.PROPOSAL_LINE_ITEM_DETAIL;
  counter = 1;
  @ViewChild('title', { static: false }) title: ElementRef;
  loaded = false;
  metaDataLoaded = false;
  preset = 'proposalLineItemTargetingPreset';
  dataSubscription: any;
  Utility = Utility;
  summaryData;
  adServer: string;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private breadcrumbService: BreadcrumbService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef) {
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.editButtonToggle = result['isOpened'];
      }
    });
    document.documentElement.style.setProperty('--cards-columns-count', '4');
  }

  ngOnInit() {
    
    this.route.params.subscribe(params => {
      this.id = params['id'];

      if (this.id) {
        this.getData();
        this.getMetaData();
        this.getTargetingDetail();
      }
    });
  }

  getTargetingDetail() {
    if (this.id) {
      this.service.getProposalLineItem(this.id.toString().concat('/targeting_details/'), {}).subscribe(results => {
        if (results && results.hasOwnProperty('raw_response')) {
          this.targetingData = results.raw_response;
        }
      });
    }
  }
  
  getData() {
    const params = {
      "fields": "id,name,server,object_state,widget_data,proposal__lead,proposalLineItemOptions,proposal__id,proposal__name,content_type_id,content_type_name",
      "depth": 3
    };
    this.dataSubscription = this.service.getProposalLineItem(this.id, params).subscribe(result => {
      this.data = result;
      this.adServer = this.data?.server?.name;
      this.loaded = true;
      this.changeDetector.detectChanges();

      if (this.data) {
        setTimeout(() => {
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': null, 'data': this.data, 'id': this.id,'widgetStatus' : this.data.widget_data,
            'filterKey': 'lineItem', 'iconHTML': 
            '<span class="icon3-proposal-line-item ic-24 w-color"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span><span class="path5"></span></span>'
          });
        }, 300);
      }
      this.breadcrumbService.addBreadcrumb({ type: 'Line Item Detail', label: this.data.name, url: this.router.url })
      // this.liOptionsCount = result.lineItemOptions ? result.lineItemOptions.value.split(", ").length : 0;

    });
  }
  getMetaData() {
    this.service.getProposalLineItem(this.id.toString().concat('/get_meta/'), {}).subscribe(result => {
      this.data_dict = result;
      this.metaDataLoaded = true;
      this.count = Object.keys(this.data_dict).length;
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
      // this.targetingData = event;
      this.getTargetingDetail();
      this.counter++;
    }
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
  }

}
