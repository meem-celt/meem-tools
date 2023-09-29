import { AfterContentInit, Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-discount-calculator',
  templateUrl: './discount-calculator.component.html',
  styleUrls: ['./discount-calculator.component.scss']
})
export class DiscountCalculatorComponent implements AfterContentInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  decimalPlaces = 0;
  discount = 0;
  tooltipDiscount = 0;
  disabled = false;

  ngAfterContentInit() {
    if (this.fields.metaData && (this.fields.metaData.disableByDefault || this.fields.metaData['discountMode'])) {
      this.form.controls[this.fields.key].disable();
      if (this.fields.metaData && this.fields.metaData.decimalPlaces) {
        this.decimalPlaces = this.fields.metaData.decimalPlaces;
      }
    }

    setTimeout(() => {
      if (this.fields.metaData && this.fields.metaData.parentField) {
        let parentField = this.fields.metaData.parentField;
        if (this.form.getRawValue()[parentField] && (this.form.controls[this.fields.key].value || this.form.controls[this.fields.key].value === 0)) {
          this.discount = ((this.form.getRawValue()[parentField] - this.form.controls[this.fields.key].value) / (this.form.getRawValue()[parentField])) * 100;
          this.tooltipDiscount = this.discount;
          this.discount = Number(this.discount.toFixed(2));
        }
        this.form.controls[parentField].valueChanges.subscribe((value) => {
          this.calculateDiscount(value);
        });
      }
      this.setDisableBasedOnOtherFields();
    }, 200);
  }

  calculateDiscount(value) {
    if (value) {
      if (!this.fields.metaData['discountMode']) {
        this.tooltipDiscount = Number((((value - this.form.controls[this.fields.key].value) / (value)) * 100));
        this.discount = Number(this.tooltipDiscount.toFixed(2));
      } else {
        let multiplier = (100 - this.discount);
        multiplier = multiplier / 100;

        let newValue = multiplier * value;
        this.form.controls[this.fields.key].setValue(Number(newValue.toFixed(2)), { emitEvent: false });
        this.form.controls[this.fields.key].markAsTouched();
        this.form.controls[this.fields.key].markAsDirty();
      }
    }
  }

  handleDiscountChange(event) {
    this.discount = Number(event.target.value);
    this.tooltipDiscount = this.discount;
    let multiplier = (100 - event.target.value);
    multiplier = multiplier / 100;

    let value = multiplier * this.form.getRawValue()[this.fields.metaData.parentField];

    this.form.controls[this.fields.key].setValue(Number(value.toFixed(this.decimalPlaces)));
    this.form.controls[this.fields.key].markAsTouched();
    this.form.controls[this.fields.key].markAsDirty();
  }
  
  onInput(event) {
    this.form.controls[this.fields.key].setValue(event.target.value);
    this.form.controls[this.fields.key].markAsTouched();
    this.form.controls[this.fields.key].markAsDirty();
    this.calculateDiscount(this.form.controls[this.fields.metaData.parentField].value);
  }

  setDisableBasedOnOtherFields() {
    if(this.fields && this.fields.metaData && this.fields.metaData['disableBasedOnOtherFieldValues']) {
      let lookUpKey = this.fields.metaData['disableBasedOnOtherFieldValues']['lookUpKey'];
      let lookUpValue = this.fields.metaData['disableBasedOnOtherFieldValues']['lookUpValue'];

      lookUpKey =  Array.isArray(lookUpKey)? lookUpKey: [lookUpKey];
      lookUpValue = Array.isArray(lookUpValue)? lookUpValue: [lookUpValue];
      let isDisabled: boolean = false;

      lookUpKey.forEach((key, index) => {
        if(this.form && this.form.controls && this.form.controls.hasOwnProperty(key)) {
          this.form.controls[key].valueChanges.subscribe((value) => { 
                value = value && value.hasOwnProperty('name')? value['name']: value;
                if(value === lookUpValue[index]) {
                  this.form.controls[this.fields.key].reset();
                  if(this.fields.metaData['disableBasedOnOtherFieldValues']['value']) {
                    const value = this.fields.metaData['disableBasedOnOtherFieldValues']['value'];
                    this.form.controls[this.fields.key].setValue(value);
                  }
                  if(this.fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
                    this.form.controls[this.fields.key].disable();
                    this.disabled = true;
                    isDisabled = true;
                  } 
                } else {
                  if(!isDisabled) {
                    !this.fields?.metaData?.['discountMode']? this.form.controls[this.fields.key].enable(): '';
                    this.disabled = false;
                  }
                }
          });
        }
      })
    }
  }
}
