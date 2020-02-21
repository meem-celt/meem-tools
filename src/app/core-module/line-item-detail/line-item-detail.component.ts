import { Component, AfterViewInit, Input, ViewChild, ElementRef, HostListener } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';

@Component({
  selector: 'app-line-item-detail',
  templateUrl: './line-item-detail.component.html',
  styleUrls: ['./line-item-detail.component.scss']
})
export class LineItemDetailComponent implements AfterViewInit {
  private routeSub: Subscription;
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
  expandTableView = false;
  data_dict: {};
  header = "Line Item Targeting Summary";
  formData: any;
  lineItemDetails: any;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private datePipe: FormatDatePipe,
    private numberPipe: FormatNumberPipe,
    private truncatePipe: TruncatePipe) {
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
    this.routeSub = this.route.params.subscribe(params => {
    this.id = params['id'];
    this.getData();
    this.getMetaData();
    this.getLineItemDetails();
    });
  }

  ngViewAfterInit() {

  }

  getLineItemDetails(){
    this.service.getLineItemDetails(this.id).subscribe(results => {
      if(results && results.lineItemDetails){
        this.lineItemDetails = results.lineItemDetails
      }
    })

  }

  getData() {
    this.service.getLineItemCaptionData(this.id).subscribe(result => {
      this.data = result;
      this.liOptionsCount = result.lineItemOptions.value.split(", ").length;
    });
  }
  getMetaData() {
    this.service.getLeadLineItemPaneMetadataDetail(this.id).subscribe(result => {
      this.data_dict = result;
      this.count = Object.keys(this.data_dict).length;
    });
  }
  getValue(dict) {
    let value = ''
    if ("pipe" in dict) {
      if (dict["pipe"] == "formatDate") {
        let pipe = new FormatDatePipe();
        value = this.datePipe.transform(dict["value"]);
      }
      if (dict["pipe"] == "formatNumber") {
        value = this.numberPipe.transform(dict["value"], "", { 'suffix': true, 'suffixForm': 'short', 'style': 'currency' });
      }
      if (dict["pipe"] == "truncate") {
        let pipe = new TruncatePipe();
        value = pipe.transform(dict["value"], 30, '...');
      }
    }
    else {
      value = dict["value"];
    }
    return value;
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
      width = 'col-7';
    }
    else if (this.count >= 15 && this.count <= 17) {
      width = 'col-9';
    }
    else if (this.count >= 18 && this.count <= 20) {
      width = 'col-10';
    }
    else if (this.count >= 21 && this.count <= 23) {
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
}
