import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { format } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';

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
  start = 0;
  paginationLoader = false;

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
    if (this.start === null) {
      return;
    }
    this.paginationLoader = true;
    const params = { 'fields' : this.fields, 'lead': this.id, 'start': this.start };
    this.service.getLineItemCore(this.service.toQueryParams(params)).subscribe({ next: result => {
      this.lineItemCount = result.recordsTotal;
      this.start = result.next ? (this.start + 10) : null;
      if (result.results.length) {
        result.results.forEach((lineItem: any) => {
          let data = {};
          let values = [];
          const discount = typeof(lineItem.discount) === 'number' && lineItem.discount !== null  ? lineItem.discount + '%' : '-';
          data['id'] = lineItem.id;
          data['name'] = lineItem.name;
          data['value'] = lineItem.value;
          if (this.configs?.['lineItemsParams']) {
            this.configs['lineItemsParams'].forEach((el: string) => {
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
      }
      this.allLoaded[1] = true;
      this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
      this.paginationLoader = false;
    }, error: () => {
      this.allLoaded[1] = true;
      this.allLoaded.includes(false) ? true : this.outputData.emit(this.leadDetails);
      this.paginationLoader = false;
    }});
  }

  closeNav() {
    if (this.isPackage) {
      this.edit.emit(false);
    } else {
      this.router.navigate(['/core/leadDetail/', this.id]);
    }
  }

  scroll(event: any) {
    let obj = event.target;
    if ((obj.scrollTop / (obj.scrollHeight - obj.offsetHeight)) * 100 > 97 && !this.paginationLoader) {
      this.getLineItems();
    }
  }
}
