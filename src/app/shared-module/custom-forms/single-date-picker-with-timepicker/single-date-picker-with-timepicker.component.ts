import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, EmbeddedViewRef, EventEmitter, Output, ComponentFactoryResolver, Renderer2, Injector, ApplicationRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { addMinutes } from 'date-fns';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { Utility } from 'src/app/_helper/utils';
import { InputFieldConfig } from '../../_config/input-field.config';

@Component({
  selector: 'app-single-date-picker-with-timepicker',
  templateUrl: './single-date-picker-with-timepicker.component.html',
  styleUrls: ['./single-date-picker-with-timepicker.component.scss'],
})

export class SingleDatePickerWithTimePickerComponent implements AfterViewInit {
  @Output() public isOpened = new EventEmitter<boolean>(false);
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: Date;
  @Input() datepickerOpen: boolean = false;

  @ViewChild('singleDatePicker') singleDatePickerRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;

  bsConfig: Partial<BsDatepickerConfig>;

  date = new Date();
  inputValue: string;
  disabledValue: string;
  setHeight: string = 'h40';
  onValueChangeDate: any;
  showDropDown = false;
  valueEntered: boolean=true;

  constructor(private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef) {
    this.bsConfig = Object.assign({},
      {
        containerClass: `theme-default single-date-picker-text`,
        dateInputFormat: 'DD MMM \'YY hh:mm a',
        isAnimated: true,
        adaptivePosition: true,
        showWeekNumbers: false,
        customTodayClass: 'custom-today-class'
      });
  }

  ngAfterViewInit() {
    this.getHeight();
    this.fields["queryOperator"] = "";
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val === null || val === undefined) {
        this.singleDatePickerRef.nativeElement.value = null;
      } else {
        this.preselect = val;
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    };
    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
    } else {
      if (this.form.controls[this.fields.key].value) {
        const _date = new Date(this.form.controls[this.fields.key].value);
        this.preselect = addMinutes(_date, _date.getTimezoneOffset());
      }
    }
  }

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.setHeight = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  onValueChange(event) {
    if (event && !isNaN(event.getTime())) {
      if (typeof event === 'string') {
        event = new Date(event);
      }
      setTimeout(() => {
        this.preselect = event;
        this.form.controls[this.fields.key].setValue(event);
        this.form.controls[this.fields.key].markAsTouched();
      }, 100);
    }
  }
  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.dateFormatting(this.form.controls[this.fields.key].value);
    }
  }

  get isSameComponent() {
    return this.fields.controlType === InputFieldConfig.singleDatePickerWithTimePicker;
  }

  get placeHolderValue() {
    return this.preselect ? this.preselect : null;
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput(event: any) {
    if (!event.target.value) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'This is a mandatory field' });
        this.valueEntered = false;
      }
    }
    else {
      this.form.controls[this.fields.key].setErrors(null);
      this.valueEntered = true;
    }
  }
}