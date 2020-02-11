import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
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

export class LeadLIPaneComponent implements OnInit {
  addButtonToggle: any;
  loadTargeting: boolean;
  lineItemdata: LineItemMetaData;
  lineItemMeta: JSON;
  data_dict: {};
  count: Number;

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
  }

  ngOnInit() {
    this.loadTargeting = false;
    this.service.getLineItemMetadata(825)
      .subscribe((result: any) => {
        if (result) {
        this.lineItemdata = result;
        }
      })

    this.service.getLeadLineItemPaneMetadataDetail(825)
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
    this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url });
  }


  getValue(dict) {
    let value = ''
    console.log(dict)
    if ("pipe" in dict){
      if (dict["pipe"] == "formatDate"){
        let pipe = new FormatDatePipe();
        value = pipe.transform(dict["value"]);
      }
      if (dict["pipe"] == "formatNumber" && Number(dict["value"])){
        let pipe = new FormatNumberPipe();
        value = pipe.transform(dict["value"], "{{ global_preferences.formats__currency_locale }}", {'suffix':true, 'suffixForm': 'short', 'style': 'currency', 'currency': "INR"});
      }
      if (dict["pipe"] == "truncate"){
        let pipe = new TruncatePipe();
        value = pipe.transform(dict["value"], 20, '...');
      }
    }
    else{
      value = dict["value"];
    }
    return value;
  }


}
