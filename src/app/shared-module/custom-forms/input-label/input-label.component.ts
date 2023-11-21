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
  tooltipText: string;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.setLabel();
    this.cdr.detectChanges();
  }

  setFieldLabelData(fieldValue?) {
    this.appendText();
    this.changeLabelBasedOnLeadCurrency();
    this.tooltipText = this.getTooltipText(fieldValue);
  }

  setLabel() {
    if (this.fields.label) {
      const fieldValue = this.form.controls[this.fields.key].value ?? '';
      this.setFieldLabelData(fieldValue);
      this.form.get(this.fields.key).valueChanges.subscribe(result => {
        this.setFieldLabelData(result);
      });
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

  getTooltipText(value) { // Do not remove input param as used in eval function
    if (this.fields && this.fields.hasOwnProperty('metaData') && this.fields.metaData.hasOwnProperty('labelTooltip')
      && Object.keys(this.data).length > 0 && Object.keys(this.data).every(key => this.data[key])) {
      return eval(this.fields.metaData.labelTooltip);
    } else if (this.fields.metaData?.['setToolTipByFieldValue']?.['eval']) {
      /*
      Add value of field as tooltip
      "setToolTipByFieldValue" : {
        "eval" : "value?.meta_data?.freeText ? 'Notes : ' + value.meta_data.freeText : ''"
      }
      */
      return Utility.protectedEval(this.fields.metaData['setToolTipByFieldValue']['eval'], value);
    } else if (!this.fields.metaData.hasOwnProperty('appendText')) {
      return this.fields.metaData.labelTooltip;
    }
    return null;
  }

}
