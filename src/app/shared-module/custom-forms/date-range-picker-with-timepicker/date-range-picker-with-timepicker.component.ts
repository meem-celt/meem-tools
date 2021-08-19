import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, Output, EventEmitter, ComponentFactoryResolver, Injector, ApplicationRef, EmbeddedViewRef, Renderer2 } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DateRangeTimePipe } from 'src/app/shared-module/_pipes/dateRangeTimePipe/dateRangeTime.pipe';
import subDays from 'date-fns/subDays';
import { Utility } from 'src/app/_helper/utils';
import { InputFieldConfig } from '../../_config/input-field.config';

@Component({
  selector: 'app-date-range-picker-with-timepicker',
  templateUrl: './date-range-picker-with-timepicker.component.html',
  styleUrls: ['./date-range-picker-with-timepicker.component.scss']
})

export class DateRangePickerWithTimepickerComponent implements AfterViewInit {
  @Output() public isOpened = new EventEmitter<boolean>(false);
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any = [];
  @Input() datepickerOpen: boolean = false;

  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;

  today = new Date();
  tempDate = subDays(this.today, 7).toISOString().split('T')[0].concat(',', this.today.toISOString().split('T')[0]);

  bsConfig: Partial<BsDatepickerConfig>;

  disabledValue: string;
  setHeight: string = 'h40';
  onValueChangeDate: any;
  showDropDown = false;
  formattedValue;

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
    this.bsConfig = Object.assign({},
      {
        containerClass: `theme-default date-range-picker-text`,
        rangeInputFormat: 'DD MMM \'YY HH:mm a',
        isAnimated: true,
        rangeSeparator: ' - ',
        adaptivePosition: true,
        showWeekNumbers: false,
        customTodayClass: 'custom-today-class'
      });
  }

  closeable(event) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
      this.isOpened.next(this.datepickerOpen);
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }


  ngAfterViewInit() {
    this.getHeight();
    this.fields["queryOperator"] = "__range";
    
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val === null || val === undefined) {
        this.datePickerRangeRef.nativeElement.value = null
      } else {
        this.preselect = val;
        this.formattedValue = DateRangeTimePipe.prototype.transform(this.preselect);
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    
    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      this.form.controls[this.fields.key].setValue(changes.preselect.currentValue);
    } else {
      if (this.form.controls[this.fields.key].value) {
        this.preselect = this.form.controls[this.fields.key].value;
        this.formattedValue = DateRangeTimePipe.prototype.transform(this.preselect);
      } 
    }
  }

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.setHeight = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  onValueChange(event, opt?: string, onDateChange = false) {
    if (event && event.length ===2 && event[0] && event[1] && event[0].getTime() && event[1].getTime()) {
      this.preselect = event;
      if (this.preselect && this.preselect[0] && this.preselect[1]) {
        if (onDateChange) {
          this.setByDefaultTime();
          this.form.controls[this.fields.key].setValue(this.preselect);
        } else {
          this.form.controls[this.fields.key].setValue(this.preselect);
        }
      }
      this.formattedValue = DateRangeTimePipe.prototype.transform(this.preselect);
      this.cdr.detectChanges();
    } else {
      console.error("daterange time picker error", event);
      this.checkForUserInput();
    }
  }

  getDateValue() {
    if (this.form.controls[this.fields.key]) {
      return this.form.controls[this.fields.key]['value'] ? this.form.controls[this.fields.key]['value'] : null;
    } else {
      return this.tempDate;
    }
  }

  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.dateFormatting(this.form.controls[this.fields.key].value);
    }
  }

  get isSameComponent() {
    return this.fields.controlType === InputFieldConfig.datepickerRangeWithTimepicker;
  }

  setByDefaultTime() {
    this.preselect[0].setHours('00');
    this.preselect[0].setMinutes('00');
    this.preselect[1].setHours('23');
    this.preselect[1].setMinutes('59');
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput() {
    if (this.form.controls[this.fields.key].value) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'This is a mandatory field' });
      }
    }
  }
}
