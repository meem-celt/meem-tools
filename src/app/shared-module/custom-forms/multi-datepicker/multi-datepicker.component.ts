import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, forwardRef, Input, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, UntypedFormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { ParentComponent } from '../../parent/parent.component';

@Component({
  selector: 'app-multi-datepicker',
  templateUrl: './multi-datepicker.component.html',
  styleUrls: ['./multi-datepicker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MultiDatepickerComponent),
      multi: true
    }]
})
export class MultiDatepickerComponent extends ParentComponent implements ControlValueAccessor {
  @ViewChild('singleDatePicker') singleDatePickerRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  @Input() form: UntypedFormGroup;
  @Input() fields: any;
  @Input() datepickerOpen: boolean = false;
  @Input() preselect: any;
  bsConfig: Partial<BsDatepickerConfig>;

  values = [];

  constructor(private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef) {
    super();
    this._bsDatePicker.dateInputFormat = 'DD MMM \'YY';
    this._bsDatePicker.adaptivePosition = true;
    this._bsDatePicker.showWeekNumbers = false;
    this._bsDatePicker.minMode = 'day';
    this._bsDatePicker.containerClass = 'theme-default single-date-picker-text';
    this._bsDatePicker.customTodayClass = 'custom-today-class';
  }

  onValueChange(event) {
    if (event) {
      this.writeValue(event);
      setTimeout(() => {
        this.datepicker.show();
      }, 0);
    }
  }

  onChange: any = () => {}
  onTouch: any = () => {}

  // this method sets the value programmatically
  writeValue(value: any) {
    const index = this.values.findIndex(el => el === value);
    if (index >= 0) {
      this.values.splice(index, 1);
    } else {
      this.values.push(value);
    }
    this.onChange(this.values);
    this.onTouch(this.values);
    this.form.controls[this.fields.key].setValue(this.values);
    this.cdr.detectChanges();
  }

  // upon UI element value changes, this method gets triggered
  registerOnChange(fn: any) {
    this.onChange = fn
  }

  // upon touching the element, this method gets triggered
  registerOnTouched(fn: any) {
    this.onTouch = fn
  }
}
