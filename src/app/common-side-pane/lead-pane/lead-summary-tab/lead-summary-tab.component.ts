import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { format } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-lead-summary-tab',
  templateUrl: './lead-summary-tab.component.html',
  styleUrls: ['./lead-summary-tab.component.scss']
})
export class LeadSummaryTabComponent {
  @Output() edit = new EventEmitter<boolean>();
  @Output() outputData = new EventEmitter<any>();
  @Input() id: string;
  @Input() isPackage = false;
  configs: {};
  leadDetails: any;
  lineItemCount = 0;
  lineItemsData = [];
  popUpMeta = {};
  popUpData = {};
  fields = 'id,name,value,startDate,endDate,discount,rate,quantity,display_value,currency,rate_card_dimension_name,rateDetails';
  allLoaded = [false, false];
  constructor(private service: ApiService, private router: Router) { }

  getBaseData(result: any) {
    this.leadDetails = result;
    this.allLoaded[0] = true;
    this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
  }

  getConfigs(config: any) {
    config?.['lineItemsParams'] ? this.fields += (',' + config['lineItemsParams'].join(',')) ?? '' : '';
    this.configs = config;
    this.popUpMeta = config['isShowPopUp'];
    this.getLineItems();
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
            let values = [];
            const discount = typeof(lineItem.discount) === 'number' && lineItem.discount !== null  ? lineItem.discount + '%' : '-';
            data['id'] = lineItem.id;
            data['name'] = lineItem.name;
            data['value'] = lineItem.value;
            if (this.configs?.['lineItemsParams']) {
              this.configs['lineItemsParams'].forEach(el => {
                lineItem?.[el] ? data[el] = lineItem[el] : '';
              });
            }
            data['info'] = [
              { 'name': 'start-end', 'value': `${format(new Date(lineItem['startDate']), "dd MMM' ''").concat(format(new Date(lineItem['startDate']), 'yy'))} - ${format(new Date(lineItem['endDate']), "dd MMM' ''").concat(format(new Date(lineItem['endDate']), 'yy'))}` },
              { 'name': 'RATE / QTY (DISC.)', 'value': `${lineItem.rate} / ${lineItem.quantity} (${discount})`},
              { 'name': 'value', 'value': lineItem['display_value'] ? lineItem['display_value'] : lineItem['value'], 'realValue': lineItem['value'], 'currency': lineItem?.currency?.name }
            ]            
            if (this.popUpMeta){
              data['info'][1]['key']='info-icon';
              data['theme'] = this.popUpMeta['theme'];
              data['popUpHeading'] = lineItem[this.popUpMeta['title']];
              data['columnHeading'] = this.popUpMeta['headings'];
              if (this.popUpMeta?.['values']) {
                for (let i = 0; i < this.popUpMeta['values'].length; i++) {
                  values[i] = lineItem[this.popUpMeta['values'][i]];
                }
                data['values'] = values;
              }
              data['currency'] = lineItem.currency.shortForm;
            }         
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

  closeNav() {
    if (this.isPackage) {
      this.edit.emit(false);
    } else {
      this.router.navigate(['/core/leadDetail/', this.id]);
    }
  }
}
