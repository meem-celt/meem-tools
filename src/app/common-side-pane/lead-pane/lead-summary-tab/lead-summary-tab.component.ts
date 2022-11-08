import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { format } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-lead-summary-tab',
  templateUrl: './lead-summary-tab.component.html',
  styleUrls: ['./lead-summary-tab.component.scss']
})
export class LeadSummaryTabComponent implements OnInit {
  @Output() edit = new EventEmitter<boolean>();
  @Output() outputData = new EventEmitter<any>();
  @Input() id: string;
  @Input() isPackage = false;
  leadDetails: any;
  lineItemCount = 0;
  lineItemsData = [];
  fields = 'id,name,value,startDate,endDate,discount,rate,quantity,display_value,currency';
  allLoaded = [false, false];
  leadName: string;
  constructor(private service: ApiService, private router: Router) { }

  ngOnInit(): void {
    this.getLineItems();
  }

  getBaseData(result: any) {
    this.leadDetails = result;
    this.allLoaded[0] = true;
    this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
  }

  getLineItems() {
    this.lineItemCount = 0;
    this.lineItemsData = [];
    const params = { 'fields' : this.fields, 'lead': this.id };
    this.service.getLineItemCore(this.service.toQueryParams(params)).subscribe({ next: res => {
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
          this.allLoaded[1] = true;
          this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
        } else {
          this.lineItemCount = res.results.length;
          this.allLoaded[1] = true;
          this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
        }
      } else {
        this.allLoaded[1] = true;
        this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
      }
    }, error: () => {
      this.allLoaded[1] = true;
      this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
    }});
  }

  updateConfig(config) {
    if (config && config?.aliasNames && Array.isArray(config.aliasNames) && config?.aliasNames.length > 0) {
      let node = config?.aliasNames.find(ele => ele.value == this.leadDetails.leadType.name);
      this.leadName = node && node.alias ? node.alias : this.leadDetails.leadType.name;
    }else{
      this.leadName = this.leadDetails.leadType.name;
    }
  }

  closeNav() {
    if (this.isPackage) {
      this.edit.emit(false);
    } else {
      this.router.navigate(['/core/leadDetail/', this.id]);
    }
  }
}
