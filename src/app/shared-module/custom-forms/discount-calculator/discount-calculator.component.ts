import { AfterContentInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-discount-calculator',
  templateUrl: './discount-calculator.component.html',
  styleUrls: ['./discount-calculator.component.scss']
})
export class DiscountCalculatorComponent implements AfterContentInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  discount = 0;

  constructor(private cdr: ChangeDetectorRef,
    private service: ApiService) { }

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
        this.discount = Number(this.discount.toFixed(2));
      }
    }
    this.calculateDiscount();
    this.changeLabelBasedOnLeadCurrency()
  }

  calculateDiscount() {
    if (this.fields.metaData && this.fields.metaData.parentField) {
      let parentField = this.fields.metaData.parentField;
      this.form.valueChanges.subscribe((value) => {
        if (this.form.getRawValue()[parentField]) {
          if (!this.fields.metaData['discountMode']) {
            this.discount = Number(((this.form.getRawValue()[parentField] - this.form.controls[this.fields.key].value) / (this.form.getRawValue()[parentField])) * 100);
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

  changeLabelBasedOnLeadCurrency() {
    const lead = Utility.getLeadFromMetaFieldForCurrencyExchange(this.fields, this.form);
    if (lead) {
      this.service.getLead(lead.toString(), {'fields': 'display_currency_exchange'}).subscribe(result => {
        if (result && result.hasOwnProperty('display_currency_exchange') && result['display_currency_exchange']) {
          this.fields.label += " (".concat(result['display_currency_exchange']['shortForm'].toString(), ")");
        }
      });
    }
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput(event: any) {
    if (!event.target.value) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ "customError": "This is a mandatory field" });
      }
    }
  }
}
