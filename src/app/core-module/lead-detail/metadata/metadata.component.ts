import { Component, Output, EventEmitter , Input, AfterViewInit} from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';

@Component({
    selector: 'metadata',
    templateUrl: './metadata.component.html',
    styleUrls: ['./metadata.component.scss']
})

export class LeadMetadataComponent implements AfterViewInit{
  @Input() id: number;

  @Output() public expandEvent = new EventEmitter<Boolean>();
    data_list: any[];
    temp: any[];
    expandMetaData = false;
    end = 11;
    data_dict: {};
    count: number;
    constructor(private service: ApiService) {
    }

    ngAfterViewInit() {
      this.getData();
    }


    expandView(event) {
      this.expandMetaData = !this.expandMetaData;
      if(this.data_list){
        if (this.expandMetaData) {
          this.end = Object.keys(this.data_dict).length;
        } else {
          this.end = 11;
        }
      }
      this.expandEvent.emit(this.expandMetaData);
      this.count = Object.keys(this.data_dict).length;
    }

    getData() {
      this.service.getLeadMetadata(this.id).subscribe(result => {
        this.data_dict = result;
        this.count = Object.keys(this.data_dict).length;
      });
    }

    getValue(dict) {
      let value = ''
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
