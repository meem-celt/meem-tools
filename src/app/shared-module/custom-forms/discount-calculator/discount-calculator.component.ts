import { AfterContentInit, Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { startOfMonth, toDate } from 'date-fns/esm';
import { debounceTime, pairwise } from 'rxjs/operators';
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
  defaultValue = 0;
  initialLoad = false;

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
      if (this.fields.metaData.fixedValue) {
        this.discount = null;

        if (this.form.getRawValue()[parentField] && this.form.controls[this.fields.key].value) {
          this.discount = Number(this.form.controls[this.fields.key].value);
          this.form.controls[this.fields.key].setValue(((this.form.getRawValue()[parentField] * this.discount) / 100).toFixed(0));
        }
      } else if (this.form.getRawValue()[parentField] && this.form.controls[this.fields.key].value) {
        this.discount = ((this.form.getRawValue()[parentField] - this.form.controls[this.fields.key].value) / (this.form.getRawValue()[parentField])) * 100;
        this.discount = Number(this.discount.toFixed(2));
      }
    }
    if (this.fields.metaData && this.fields.metaData.defaultValue) {
      let url = this.fields.metaData.defaultValue.url;
      if (this.fields.metaData.defaultValue.monthParam) {
        let month = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
        url = url.replace('{0}', month);
      }
      this.service.getBaseURL(url).toPromise().then(result => {
        if (result && result['percentage']) {
          this.defaultValue = Number(result['percentage']);
        } else {
          this.defaultValue = 100;
        }
      });
    }
    this.calculateDiscount();
    this.changeLabelBasedOnLeadCurrency()
  }

  calculateDiscount() {
    if (this.fields.metaData && this.fields.metaData.parentField) {
      let parentField = this.fields.metaData.parentField;
      this.form.controls[parentField].valueChanges.pipe(debounceTime(500), pairwise()).subscribe(([prev, next]) => {
        console.log(this.form.getRawValue());
        console.log(this.form.getRawValue()[parentField]);
        if (this.form.getRawValue()[parentField] && (prev != next || !this.initialLoad)) {
          if (!this.fields.metaData['discountMode']) {
            this.discount = Number((((this.form.getRawValue()[parentField] - this.form.controls[this.fields.key].value) / (this.form.getRawValue()[parentField])) * 100).toFixed(2));
          } else {
            if (!this.fields.metaData.fixedValue) {
              let multiplier = (100 - this.discount);
              multiplier = multiplier / 100;
          
              let value = multiplier * this.form.getRawValue()[this.fields.metaData.parentField];
              this.form.controls[this.fields.key].setValue(value.toFixed(2), { emitEvent: false });
            } else {
              console.log('hi3');
              console.log(this.form.controls[this.fields.key].value);
              if (this.form.controls[this.fields.key].value !== null && this.form.controls[this.fields.key].value !== undefined && !isNaN(this.form.controls[this.fields.key].value)) {
                console.log('hi5');
                if (this.discount !== null) {
                  let value = (this.form.controls[this.fields.key].value / this.form.controls[parentField].value) * 100;
                  this.discount = Number(value.toFixed(0));
                } else {
                  this.discount = Number(this.form.controls[this.fields.key].value);
                  this.form.controls[this.fields.key].setValue(((this.form.getRawValue()[parentField] * this.discount) / 100).toFixed(0), { emitEvent: false });
                  this.initialLoad = true;
                }
              } else {
                console.log('hi4');
                this.discount = this.defaultValue;
                this.form.controls[this.fields.key].setValue(this.form.controls[this.fields.metaData.parentField].value, { emitEvent: false });
                let value = (this.form.controls[this.fields.key].value / this.discount) * 100;
                this.form.controls[this.fields.metaData.parentField].setValue(value.toFixed(0), { emitEvent: false });
                this.initialLoad = true;
              }
            }
          }
        }
      })
    }
  }

  handleDiscountChange(event) {
    if (!this.fields.metaData.fixedValue) {
      this.discount = Number(event.target.value);
      let multiplier = (100 - event.target.value);
      multiplier = multiplier / 100;
  
      let value = multiplier * this.form.getRawValue()[this.fields.metaData.parentField];
  
      this.form.controls[this.fields.key].setValue(value.toFixed(2));
    } else {
      this.discount = Number(event.target.value);
      if (this.discount) {
        let value = (this.form.controls[this.fields.key].value / this.discount) * 100;
        this.form.controls[this.fields.metaData.parentField].setValue(value.toFixed(0), { emitEvent: false });
      } else {
        let value = this.form.controls[this.fields.key].value;
        this.form.controls[this.fields.metaData.parentField].setValue(value, { emitEvent: false });
      }
    }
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
}
