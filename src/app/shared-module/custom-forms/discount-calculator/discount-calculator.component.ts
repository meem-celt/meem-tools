import { AfterContentInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-discount-calculator',
  templateUrl: './discount-calculator.component.html',
  styleUrls: ['./discount-calculator.component.scss']
})
export class DiscountCalculatorComponent implements AfterContentInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  discount = null;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterContentInit() {
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
    }
    setTimeout(() => {
      this.calculateDiscount();
    }, 50);
  }

  calculateDiscount() {
    if (this.fields.metaData && this.fields.metaData.parentField) {
      let parentField = this.fields.metaData.parentField;
      this.form.valueChanges.subscribe(()  => {
        if(this.form.getRawValue()[parentField]) {
          this.discount = ((this.form.getRawValue()[parentField] - this.form.controls[this.fields.key].value) / (this.form.getRawValue()[parentField])) * 100;
        }
      })
    }
  }

  onInput(event) {
    this.form.controls[this.fields.key].setValue(event.target.value);
    this.form.controls[this.fields.key].markAsTouched();
    this.calculateDiscount();
  }
}
