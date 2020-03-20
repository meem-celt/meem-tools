import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { LineItemMetaData } from 'src/app/_models/lineItem';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';
// import { LineItemDetails } from 'src/app/_models/lineItemDetail';

@Component({
  selector: 'app-lead-li-pane',
  templateUrl: './lead-li-pane.component.html',
  styleUrls: ['./lead-li-pane.component.scss']
})

export class LeadLIPaneComponent implements OnChanges {
  @Input() id: number;
  addButtonToggle: any;
  loadTargeting: boolean;
  lineItemdata: LineItemMetaData;
  lineItemMeta: JSON;
  data_dict: {};
  count: number;

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService,
    private datePipe: FormatDatePipe,
    private numberPipe: FormatNumberPipe,
    private truncatePipe: TruncatePipe,
    private route: ActivatedRoute
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.id.currentValue) {
      this.id = changes.id.currentValue;
      this.loadData();
    }
  }

  loadData() {
    this.loadTargeting = true;
    this.service.getLineItemMetadata(this.id)
      .subscribe((result: any) => {
        if (result) {
        this.lineItemdata = result;
        }
      })

    this.service.getLeadLineItemPaneMetadataDetail(this.id)
      .subscribe((meta: any) => {
        if (meta) {
          this.data_dict = meta;
          this.count = Object.keys(this.data_dict).length;
        }
      })
  }

  loadTargetingComponent(){
    this.loadTargeting = true;
  }

  closeNav() {
    this.dataShare.toggleLineItemPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  navigateLineItemDetail() {
    this.router.navigateByUrl('core/lineItemDetail/' + this.lineItemdata.id);
  }

  getValue(dict) {
      let value = ''
      switch (dict["pipe"]) {
        case('formatDate'):
          let pipe = new FormatDatePipe();
          value = this.datePipe.transform(dict["value"]);
          break;
        case('formatNumber'):
          value = this.numberPipe.transform(dict["value"], "", { 'suffix': true, 'suffixForm': 'short', 'style': 'currency'});
          break;
        case('truncate'):
          value = this.truncatePipe.transform(dict["value"], 30, '...');
          break;

        default:
          value = dict["value"]
          break;
      }
      return value;
  }


}
