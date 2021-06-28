import { Component, OnInit, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { format } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lead-pane',
  templateUrl: './lead-pane.component.html',
  styleUrls: ['./lead-pane.component.scss']
})
export class LeadPaneComponent implements OnInit {
  @Input() leadName;
  @Input() leadId;
  leadDetails;
  data_dict = [];
  count = 0;
  metaCountDisplay = 6;
  lineItemCount = 0;
  lineItemsData = [];
  loadLineItems = false;
  leadFormLoaded = false;
  subTab = 0;
  currentTab;
  fields = 'id,name,value,startDate,endDate,discount,rate,quantity,display_value';
  constructor(private service: ApiService, private dataShare:DataShareService, private router: Router) { }

  ngOnInit(): void {
    this.getData();
    this.getLineItems();
  }

  getData() {
    this.service.getLeadCaptionData(this.leadId).subscribe(result => {
       if(result) {
         this.leadDetails = result;
       }
    });
    this.service.getLeadMetadata(this.leadId).subscribe(result => {
      this.leadFormLoaded = true;
      this.data_dict = result;
      this.count = Object.keys(this.data_dict).length;
      this.metaCountDisplay = Object.keys(this.data_dict).length < 6 ? Object.keys(this.data_dict).length : 6;
    },
    error => {this.data_dict = [];
    });
  }

  getLineItems() {
    if(this.currentTab !== this.subTab) {
      this.lineItemCount = 0;
      this.lineItemsData = [];
      this.loadLineItems = false;
      const params = {'fields' : this.fields};
      this.service.getLIneItemsByLeadId(this.leadId, '?fields=' + this.service.toQueryParams(params)).subscribe(res => {
        if(res && res.results) {
          if(res.results.length > 0) {
           this.lineItemCount = res.results.length;
           res.results.forEach((lineItem,index) => {
             let data = {};
             const discount = typeof(lineItem.discount) === 'number' && lineItem.discount !== null  ? lineItem.discount + '%' : '-';
             data['id'] = lineItem.id;
             data['name'] = lineItem.name;
             let lineItemValue;
             if (lineItem.hasOwnProperty('display_value') && lineItem.display_value) {
              lineItemValue = lineItem.display_value;
            } else {
               lineItemValue = lineItem.value;
             }
             data['info'] = [
               { 'name': 'start-end', 'value': `${format(new Date(lineItem['startDate']), "dd MMM' ''").concat(format(new Date(lineItem['startDate']), 'yy'))} - ${format(new Date(lineItem['endDate']), "dd MMM' ''").concat(format(new Date(lineItem['endDate']), 'yy'))}` },
               { 'name': 'RATE / QTY (DISC.)', 'value': `${lineItem.rate} / ${lineItem.quantity} (${discount})` },
               { 'name': 'value', 'value': lineItemValue }
             ]
             this.lineItemsData.push(data);
             if(res.results.length  == index + 1) {
               this.loadLineItems = true;
             }
           });
          } else {
           this.lineItemCount = res.results.length;
           this.loadLineItems = true;
          }
        }
      }, () => {
        this.loadLineItems = true;
      });
      this.currentTab = this.subTab;
    }
  }

  closeNav() {
    this.dataShare.toggleApprovalPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
