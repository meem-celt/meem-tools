import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-proposal-line-item-detail',
  templateUrl: './proposal-line-item-detail.component.html',
  styleUrls: ['./proposal-line-item-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class ProposalLineItemDetailComponent {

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
  summaryData;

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
    
    this.route.params.subscribe(params => {
      this.id = params['id'];
      this.getData();
      this.getMetaData();
      this.getTargetingDetail();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '4');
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
      "fields": "id,name,server,proposal__lead,proposal__lead,proposalLineItemOptions",
      "depth": 3
    };
    this.dataSubscription = this.service.getProposalLineItem(this.id, params).subscribe(result => {
      this.data = result;
      this.loaded = true;
      this.changeDetector.detectChanges();

      if (this.data) {
        setTimeout(() => {
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': null, 'data': this.data, 'id': this.id,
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
  calculateMetadataTableWidth() {
    let width = '';
    if (this.count >= 12 && this.count <= 14) {
      document.documentElement.style.setProperty('--cards-columns-count', '5');
      width = 'col-8';
    }
    else if (this.count >= 15 && this.count <= 17) {
      document.documentElement.style.setProperty('--cards-columns-count', '6');
      width = 'col-9';
    }
    else if (this.count >= 18 && this.count <= 20) {
      document.documentElement.style.setProperty('--cards-columns-count', '7');
      width = 'col-10';
    }
    else if (this.count >= 21 && this.count <= 23) {
      document.documentElement.style.setProperty('--cards-columns-count', '8');
      width = 'col-12';
    }
    return width;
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
