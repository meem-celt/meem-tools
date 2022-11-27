import { AfterViewInit, Component, Input, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-input-label',
  templateUrl: './input-label.component.html',
  styleUrls: ['./input-label.component.scss']
})
export class InputLabelComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() horizontalOrientation: boolean;
  @Input() darkTheme: boolean;
  data = {};
  showLabel = true;
  infoPopup: any;
  showPopup: boolean = false;
  tooltipText: string;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.setLabel();
    this.setInfoPopup()
    this.cdr.detectChanges();
  }

  setLabel() {
    if (this.fields.label) {
      this.appendText();
      this.changeLabelBasedOnLeadCurrency();
      this.tooltipText = this.getTooltipText();
      this.setLabelBasedOnOtherFields();
    }
  }

  appendText() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty('appendText')) {
      let value: any;
      switch (this.fields.metaData['appendText']['type']) {
        case "localStorage":
          value = JSON.parse(localStorage.getItem(this.fields.metaData['appendText']['storageKey']));
          break;
        case "sessionStorage":
          value = JSON.parse(sessionStorage.getItem(this.fields.metaData['appendText']['storageKey']));
          break;
        case "form":
          value = this.form.controls[this.fields.metaData['appendText']['key']].value;
          break;
      }
      
      if (!value) {
        return;
      }

      if (this.fields.metaData['appendText'].hasOwnProperty('key') && this.fields.metaData['appendText']['key']) {
        value = value[this.fields.metaData['appendText']['key']];
      }
      if (value.hasOwnProperty("id")) {
        value = value['id'];
      }
      switch (this.fields.metaData['appendText']['appendType']) {
        case "baseURL":
          const url = eval(this.fields.metaData['appendText']['url']);
          const hasKeys = this.fields.metaData['appendText']['responseKeyCheck'];
          this.service.getBaseURL(url).subscribe(result => {
            if (result && Object.keys(result).every(el => hasKeys.includes(el))) {
              this.data = result;
            }
          });
          break;
      }
    }
  }

  changeLabelBasedOnLeadCurrency() {
    const lead = Utility.getLeadFromMetaFieldForCurrencyExchange(this.fields, this.form);
    if (lead) {
      this.service.getLead(lead.toString(), { 'fields': 'display_currency_exchange' }).subscribe(result => {
        if (result && result.hasOwnProperty('display_currency_exchange') && result['display_currency_exchange']) {
          this.fields.label += " (".concat(result['display_currency_exchange']['shortForm'].toString(), ")");
        }
      });
    }
  }

  getTooltipText() {
    if (this.fields && this.fields.hasOwnProperty('metaData') && this.fields.metaData.hasOwnProperty('labelTooltip') 
      && Object.keys(this.data).length > 0 && Object.keys(this.data).every(key => this.data[key])) {
      return eval(this.fields.metaData.labelTooltip);
    } else if(!this.fields.metaData.hasOwnProperty('appendText')) {
      return this.fields.metaData.labelTooltip;
    }
    return null;
  }

  setInfoPopup() {
    this.infoPopup = this.fields?.metaData?.infoPopup? this.fields?.metaData?.infoPopup: '';
  }
  
  setLabelBasedOnOtherFields() {
    const meta = this.fields?.metaData?.hasOwnProperty('setLabelByField') ? this.fields.metaData['setLabelByField'] : {};
    if(meta['lookUpKey'] && meta['lookUpValues'] && this.form?.controls?.[meta['lookUpKey']]) {
      this.form.controls[meta['lookUpKey']].valueChanges.subscribe(result => {
        if(result && result.hasOwnProperty('name')) {
           this.fields.label = meta['lookUpValues'][result['name']] ? meta['lookUpValues'][result['name']]: this.fields.label;
        }
      });
    }
  }
}
