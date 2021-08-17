import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, EventEmitter, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { addMinutes } from 'date-fns';
import { InputFieldConfig } from '../../_config/input-field.config';
@Component({
  selector: 'app-single-date-picker',
  templateUrl: './single-date-picker.component.html',
  styleUrls: ['./single-date-picker.component.scss']
})
export class SingleDatePickerComponent implements AfterViewInit {
  @Output() public isOpened = new EventEmitter<boolean>(false);
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  @Input() datepickerOpen: boolean = false;
  @ViewChild('singleDatePicker') singleDatePickerRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  bsConfig: Partial<BsDatepickerConfig>;
  dateValue: any;
  disabledValue: string;
  setHeight: string = 'h40';
  minDate: any;
  valueEntered: boolean = true;
  constructor(private dataShare: DataShareService,
    private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef) {
    this._bsDatePicker.dateInputFormat = 'DD MMM \'YY';
    this._bsDatePicker.isAnimated = true;
    this._bsDatePicker.adaptivePosition = true;
    this._bsDatePicker.showWeekNumbers = false;
    this._bsDatePicker.minMode = 'day';
    this._bsDatePicker.containerClass = 'theme-default single-date-picker-text';
    this._bsDatePicker.customTodayClass = 'custom-today-class';
  }
  ngAfterViewInit() {
    this.getHeight();
    this.fields["queryOperator"] = "";
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val === null || val === undefined) {
        this.singleDatePickerRef.nativeElement.value = null;
      }
      this.preselect = val;
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    this.dataShare.getDropDownStateForFilter().subscribe(res => {
      if (res && !this.datepickerOpen) {
        this.datepicker.hide();
      }
    });
    this.dataShare.getToggleCloseDatePicker().subscribe(event => {
      if (this.datepicker) {
        this.datepicker.hide();
      }
    });

    this.setDefaultValue();

    if (this.fields.metaData && this.fields.metaData['minDate']) {
      this.form.controls[this.fields.metaData['minDate']].valueChanges.subscribe(result => {
        this.minDate = new Date(result);
      })
    }
    this.checkForDisabledField();
    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      this.dateValue = changes.preselect.currentValue;
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
    } else {
      if (this.form.controls[this.fields.key].value) {
        this.preselect = new Date(this.form.controls[this.fields.key].value);
        this.checkForDisabledField();
      }
    }
    if (changes && changes.datepickerOpen && this.datepicker) {
      this.datepickerOpen = changes.datepickerOpen.currentValue;
      if (this.datepickerOpen) {
        this.datepicker.show();
      } else {
        this.datepicker.hide();
      }
    }
  }

  setDefaultValue() {
    if (this.fields.metaData && this.fields.metaData.defaultValue && !this.form['isEditForm']) {
      if (this.form && this.form.controls && this.form.controls[this.fields.key] && !this.form.controls[this.fields.key].value) {
        const defaultValue = new Date();
        // const preselectedDate = format(new Date(defaultValue), "dd MMM").concat(" '", format(new Date(defaultValue), "yy"));
        // this.singleDatePickerRef.nativeElement.value = `${preselectedDate}`;
        this.onValueChange(defaultValue);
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
    let value = null
    if (event && !isNaN(event.getTime())) {
      if (typeof event === 'string') {
        event = new Date(event);
      }
      value = new Date(event.getTime() - event.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      setTimeout(() => {
        this.preselect = event;
        this.form.controls[this.fields.key].setValue(event);
        this.form.controls[this.fields.key].markAsTouched();
      }, 100);
    }
  }


  closeable(event) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
      this.isOpened.next(this.datepickerOpen);
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }
  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.dateFormatting(this.form.controls[this.fields.key].value);
      this.form.controls[this.fields.key].setValue(this.disabledValue);
    }
  }
  get isSameComponent() {
    return this.fields.controlType === InputFieldConfig.singleDatePicker;
  }

  checkForDisabledField() {
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      this.form.controls[this.fields.key].disable();
      this.fields.disabled = true;
      this.setDisabledValue();
    }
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