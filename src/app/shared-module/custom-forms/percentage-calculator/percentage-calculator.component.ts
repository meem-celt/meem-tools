import { AfterViewInit, Component, Input, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { toDate } from 'date-fns/esm';
import { lastValueFrom, startWith } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-percentage-calculator',
  templateUrl: './percentage-calculator.component.html',
  styleUrls: ['./percentage-calculator.component.scss']
})
export class PercentageCalculatorComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  fixedValue: number;
  defaultValue = 0;
  parentField: string;
  lineItemQuantity: string = 'lineItem_quantity';
  fixedField: string;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    if (this.fields.metaData) {
      if (this.fields.metaData.parentField) {
        this.parentField = this.fields.metaData.parentField;
      }
      if (this.fields.metaData.lineItemQuantity) {
        this.lineItemQuantity = this.fields.metaData.lineItemQuantity;
      }
      if (this.fields.metaData.defaultValue) {
        let url = this.fields.metaData.defaultValue.url;
        if (this.fields.metaData.defaultValue.monthParam) {
          let month = Utility.toISOLocal(toDate(new Date())).split('T')[0];
          url = url.replace('{0}', month);
        }
        lastValueFrom(this.service.getBaseURL(url)).then(result => {
          if (result && result['percentage']) {
            this.defaultValue = Number(result['percentage']);
          } else {
            this.defaultValue = 100;
          }
          this.calculatePercentage();
          this.setFixedValue();
        });
      }
    }
    this.cdr.detectChanges();
  }


  setFixedValue() {
    if (this.form.controls[this.fields.key] && this.form.get(this.lineItemQuantity) && this.form.controls[this.lineItemQuantity].value) {
      this.fixedValue = this.form.controls[this.lineItemQuantity].value;
    } else {
      this.form.controls[this.fields.key].setValue(this.defaultValue);
      this.fixedValue = this.form.controls[this.parentField].value;
      if (this.form.get(this.lineItemQuantity)) {
        this.form.controls[this.lineItemQuantity].setValue(this.fixedValue);
      }
      this.handlePercentageChange(this.defaultValue);
    }
  }

  calculatePercentage() {
    this.form.controls[this.parentField].valueChanges.pipe().subscribe(result => {
      if (result) {
        let value = (this.fixedValue / result) * 100;
        this.form.controls[this.fields.key].setValue(Number(value.toFixed(2)));
      }
    });
  }

  handlePercentageChange(value) {
    let percentValue = Number(value);
    if (percentValue) {
      let value = (this.fixedValue / percentValue) * 100;
      this.form.controls[this.fields.metaData.parentField].setValue(Number(value.toFixed(0)), { emitEvent: false });
    } else {
      this.form.controls[this.fields.metaData.parentField].setValue(this.fixedValue, { emitEvent: false });
    }

    if (percentValue <= 0 || percentValue > 100) {
      this.form.controls[this.fields.key].setErrors({ 'customError': this.fields.label.toUpperCase() + ' must be greater than 0 and less than or equal to 100' });
    } else {
      this.form.controls[this.fields.key].setErrors(null);
    }
  }
}
