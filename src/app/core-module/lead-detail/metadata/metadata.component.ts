import { Component, Output, EventEmitter , Input, AfterViewInit} from '@angular/core';
import { ApiService } from '../../../_services/api.service';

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
    constructor(private service: ApiService) {
    }

    ngAfterViewInit() {
        console.log(this.id);
        this.getData();
    }


    expandView(event) {
      this.expandMetaData = !this.expandMetaData;
      if(this.data_list){
        if (this.expandMetaData) {
          this.end = this.data_list.length;
        } else {
          this.end = 11;
        }
      }
      this.expandEvent.emit(this.expandMetaData);
    }

    getData() {
      this.service.getLeadMetadata(this.id).subscribe(result => {
        this.data_dict = result;
      });
      this.service.getLeadRevenuedata(this.id).subscribe(result => {
        this.data_dict = Object.assign({}, this.data_dict, result);
      });
    }
}
