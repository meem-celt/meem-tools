import { AfterViewInit, Component, Input, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { startOfMonth, toDate } from 'date-fns/esm';
import { Subscription } from 'rxjs';
import { startWith } from 'rxjs/operators';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-percentage-calculator',
  templateUrl: './percentage-calculator.component.html',
  styleUrls: ['./percentage-calculator.component.scss']
})
export class PercentageCalculatorComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  numberValue: number;
  defaultValue = 0;
  parentField: string;
  fixedField: string;
  parentValueSubscription: Subscription;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    if (this.fields.metaData) {
      if (this.fields.metaData.parentField) {
        this.parentField = this.fields.metaData.parentField;
      }
      if (this.fields.metaData.defaultValue) {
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

          this.calculatePercentage();
        });
      }
    }

    this.cdr.detectChanges();
  }

  calculatePercentage() {
    this.parentValueSubscription = this.form.controls[this.parentField].valueChanges.pipe(startWith(1)).subscribe(result => {
      if (this.form.controls[this.parentField].value) {
        if (this.form.controls[this.fields.key].value === null || this.form.controls[this.fields.key].value === undefined || isNaN(this.form.controls[this.fields.key].value)) {
          this.form.controls[this.fields.key].setValue(this.defaultValue);
        }

        this.handlePercentageChange({ target: { value: this.form.controls[this.fields.key].value } });
        this.parentValueSubscription.unsubscribe();
      }
    });
  }

  handlePercentageChange(event: any) {
    let percentValue = Number(event.target.value);

    if (percentValue) {
      let value = (this.form.controls[this.parentField].value / percentValue) * 100;
      this.numberValue = Number(value.toFixed(0));
    } else {
      this.numberValue = 0;
    }

    this.setError(percentValue);
  }

  handleNumberChange(event: any) {
    let numberValue = Number(event.target.value);
    let percentValue: number;

    if (numberValue) {
      percentValue = (this.form.controls[this.parentField].value / this.numberValue) * 100;
    } else {
      percentValue = 0;
    }

    this.form.controls[this.fields.key].setValue(Number(percentValue.toFixed(2)));
    this.setError(percentValue);
  }

  setError(percentValue: number) {
    if (percentValue <= 0 || percentValue > 100) {
      this.form.controls[this.fields.key].setErrors({ 'customError': this.fields.label.toUpperCase() + ' must be greater than 0 and less than or equal to 100' });
    } else {
      this.form.controls[this.fields.key].setErrors(null);
    }
  }
}
