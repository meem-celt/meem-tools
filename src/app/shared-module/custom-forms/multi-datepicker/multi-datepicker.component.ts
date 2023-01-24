import { Component, ElementRef, forwardRef, Input, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, UntypedFormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';

@Component({
  selector: 'app-multi-datepicker',
  templateUrl: './multi-datepicker.component.html',
  styleUrls: ['./multi-datepicker.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MultiDatepickerComponent),
      multi: true
    }]
})
export class MultiDatepickerComponent implements ControlValueAccessor {
  @ViewChild('singleDatePicker') singleDatePickerRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  @Input() form: UntypedFormGroup;
  @Input() fields: any;
  @Input() datepickerOpen: boolean = false;
  @Input() preselect: any;
  bsConfig: Partial<BsDatepickerConfig>;
  disabledValue: string;

  value = [];


  constructor(private _bsDatePicker: BsDatepickerConfig) {
    this._bsDatePicker.dateInputFormat = 'DD MMM \'YY';
    this._bsDatePicker.isAnimated = true;
    this._bsDatePicker.adaptivePosition = true;
    this._bsDatePicker.showWeekNumbers = false;
    this._bsDatePicker.minMode = 'day';
    this._bsDatePicker.containerClass = 'theme-default single-date-picker-text';
    this._bsDatePicker.customTodayClass = 'custom-today-class';
  }

  closeable(event) { }

  onValueChange(event) {
    if (event) {
      this.writeValue(event);
    }
  }

  onChange: any = () => {}
  onTouch: any = () => {}

  // this method sets the value programmatically
  writeValue(value: any) {
    this.value.push(value);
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
