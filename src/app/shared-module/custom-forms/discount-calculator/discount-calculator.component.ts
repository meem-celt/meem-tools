import { AfterContentInit, Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-discount-calculator',
  templateUrl: './discount-calculator.component.html',
  styleUrls: ['./discount-calculator.component.scss']
})
export class DiscountCalculatorComponent implements AfterContentInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  discount = 0;
  tooltipDiscount = 0;

  constructor(private service: ApiService) { }

  ngAfterContentInit() {
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
    }
    if (this.fields.metaData && this.fields.metaData['discountMode']) {
      this.form.controls[this.fields.key].disable();
    }
    if (this.fields.metaData && this.fields.metaData.parentField) {
      let parentField = this.fields.metaData.parentField;
      if (this.form.getRawValue()[parentField] && this.form.controls[this.fields.key].value) {
        this.discount = ((this.form.getRawValue()[parentField] - this.form.controls[this.fields.key].value) / (this.form.getRawValue()[parentField])) * 100;
        this.tooltipDiscount = this.discount;
        this.discount = Number(this.discount.toFixed(2));
      }
    }
    this.calculateDiscount();
  }

  calculateDiscount() {
    if (this.fields.metaData && this.fields.metaData.parentField) {
      let parentField = this.fields.metaData.parentField;
      this.form.valueChanges.subscribe((value) => {
        if (this.form.getRawValue()[parentField]) {
          if (!this.fields.metaData['discountMode']) {
            this.tooltipDiscount = Number((((this.form.getRawValue()[parentField] - this.form.controls[this.fields.key].value) / (this.form.getRawValue()[parentField])) * 100));
            this.discount = Number(this.tooltipDiscount.toFixed(2));
          } else {
            let multiplier = (100 - this.discount);
            multiplier = multiplier / 100;
        
            let value = multiplier * this.form.getRawValue()[this.fields.metaData.parentField];
            this.form.controls[this.fields.key].setValue(value.toFixed(2), {emitEvent: false});
          }
        }
      })
    }
  }

  handleDiscountChange(event) {
    this.discount = Number(event.target.value);
    this.tooltipDiscount = this.discount;
    let multiplier = (100 - event.target.value);
    multiplier = multiplier / 100;

    let value = multiplier * this.form.getRawValue()[this.fields.metaData.parentField];

    this.form.controls[this.fields.key].setValue(value.toFixed(2));
  }

  onInput(event) {
    this.form.controls[this.fields.key].setValue(event.target.value);
    this.form.controls[this.fields.key].markAsTouched();
    this.calculateDiscount();
  }
}
