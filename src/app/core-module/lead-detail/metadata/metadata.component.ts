import { Component, OnInit, Input, AfterViewInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';

@Component({
    selector: 'metadata',
    templateUrl: './metadata.component.html',
    styleUrls: ['./metadata.component.scss']
})

export class LeadMetadataComponent implements AfterViewInit{
    @Input() id: number;
    data_list: any[];
    temp: any[];
    expand = false;
    end = 11;
    data_dict: {};
    constructor(private service: ApiService) {
    }
    ngAfterViewInit() {
        console.log(this.id);
        this.getData();
    }

    expandView(event) {
      this.expand = !this.expand;
      if (this.expand) {
        this.end = this.data_list.length;
      } else {
        this.end = 11;
      }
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
