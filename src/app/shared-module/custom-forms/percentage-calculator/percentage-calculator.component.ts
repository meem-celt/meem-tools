import { AfterViewInit, Component, Input, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { toDate } from 'date-fns/esm';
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

  fixedValue: number;
  defaultValue = 0;
  parentField: string;
  fixedField: string;
  firstLoad = true;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    if (this.fields.metaData) {
      if (this.fields.metaData.parentField) {
        this.parentField = this.fields.metaData.parentField;
      }
      if (this.fields.metaData.defaultValue) {
        let url = this.fields.metaData.defaultValue.url;
        if (this.fields.metaData.defaultValue.monthParam) {
          let month = Utility.toISOLocal(toDate(new Date())).split('T')[0];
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
    this.form.controls[this.parentField].valueChanges.pipe(startWith(1)).subscribe(result => {
      if (this.form.controls[this.parentField].value) {
        if (this.form.controls[this.fields.key].value !== null && this.form.controls[this.fields.key].value !== undefined && !isNaN(this.form.controls[this.fields.key].value)) {
          if (!this.firstLoad) {
            if (this.fixedValue !== undefined) {
              let value = (this.fixedValue / this.form.controls[this.parentField].value) * 100;
              this.form.controls[this.fields.key].setValue(Number(value.toFixed(2)));
            } else {
              if (sessionStorage.getItem('fixedValue')) {
                this.fixedValue = Number(sessionStorage.getItem('fixedValue'));
              } else {
                let value = (this.form.controls[this.parentField].value * this.form.controls[this.fields.key].value) / 100;
                this.fixedValue = Number(value.toFixed(0));
                sessionStorage.setItem('fixedValue', this.form.controls[this.parentField].value.toString());
              }
            }
  
            if (this.form.controls[this.fields.key].value <= 0 || this.form.controls[this.fields.key].value > 100) {
              this.form.controls[this.fields.key].setErrors({ 'customError': this.fields.label.toUpperCase() + ' must be greater than 0 and less than or equal to 100' });
            } else {
              this.form.controls[this.fields.key].setErrors(null);
            }
          } else {
            this.firstLoad = false;
          }
        } else {
          this.form.controls[this.fields.key].setValue(this.defaultValue);
          this.fixedValue = this.form.controls[this.parentField].value;
          sessionStorage.setItem('fixedValue', this.form.controls[this.parentField].value.toString());
          let value = (this.fixedValue / this.form.controls[this.fields.key].value) * 100;
          this.form.controls[this.parentField].setValue(Number(value.toFixed(0)), { emitEvent: false });
        }
      }
    });
  }

  handlePercentageChange(event) {
    let percentValue = Number(event.target.value);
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
