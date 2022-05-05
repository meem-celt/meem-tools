import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { format } from 'date-fns';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lead-pane',
  templateUrl: './lead-pane.component.html',
  styleUrls: ['./lead-pane.component.scss']
})
export class LeadPaneComponent implements OnInit {
  @Output() edit = new EventEmitter<boolean>();
  @Input() leadName: string;
  @Input() leadId: string;
  @Input() isPackage = false;
  contextName = 'Lead';
  leadDetails;
  data_dict = [];
  lineItemCount = 0;
  lineItemsData = [];
  loadLineItems = false;
  leadFormLoaded = false;
  loaded = false;
  subTab = 0;
  currentTab;
  fields = 'id,name,value,startDate,endDate,discount,rate,quantity,display_value,currency';

  constructor(private service: ApiService, private router: Router) { }

  ngOnInit(): void {
    this.getData();
    this.getLineItems();
  }

  getData() {
    if (this.isPackage) {
      this.contextName = 'Package';
    } else {
      this.service.getLeadCaptionData(this.leadId).subscribe(result => {
        if(result) {
          this.leadDetails = result;
          this.leadFormLoaded = true;
          this.loaded = this.loadLineItems ? true : false;
        }
      });
    }
  }

  getLineItems() {
    if (this.currentTab !== this.subTab) {
      this.lineItemCount = 0;
      this.lineItemsData = [];
      this.loadLineItems = false;
      const params = { 'fields' : this.fields, 'lead': this.leadId };
      this.service.getLineItemCore(this.service.toQueryParams(params)).subscribe(res => {
        if (res && res.results) {
          if (res.results.length > 0) {
            this.lineItemCount = res.results.length;
            res.results.forEach((lineItem) => {
              let data = {};
              const discount = typeof(lineItem.discount) === 'number' && lineItem.discount !== null  ? lineItem.discount + '%' : '-';
              data['id'] = lineItem.id;
              data['name'] = lineItem.name;
              data['value'] = lineItem.value;
              data['info'] = [
                { 'name': 'start-end', 'value': `${format(new Date(lineItem['startDate']), "dd MMM' ''").concat(format(new Date(lineItem['startDate']), 'yy'))} - ${format(new Date(lineItem['endDate']), "dd MMM' ''").concat(format(new Date(lineItem['endDate']), 'yy'))}` },
                { 'name': 'RATE / QTY (DISC.)', 'value': `${lineItem.rate} / ${lineItem.quantity} (${discount})` },
                { 'name': 'value', 'value': lineItem['display_value'] ? lineItem['display_value'] : lineItem['value'], 'realValue': lineItem['value'], 'currency': lineItem?.currency?.name }
              ]
              this.lineItemsData.push(data);
            });
            this.loadLineItems = true;
            this.loaded = this.leadFormLoaded ? true : false;
          } else {
            this.lineItemCount = res.results.length;
            this.loadLineItems = true;
            this.loaded = this.leadFormLoaded ? true : false;
          }
        } else {
          this.loaded = this.leadFormLoaded ? true : false;
        }
      }, () => {
        this.loadLineItems = true;
        this.loaded = this.leadFormLoaded ? true : false;
      });
      this.currentTab = this.subTab;
    }
  }

  closeNav() {
    if (this.isPackage) {
      this.edit.emit(false);
    } else {
      this.router.navigate(['/core/leadDetail/', this.leadId]);
    }
  }
}
