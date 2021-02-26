import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, EmbeddedViewRef, EventEmitter, Output, ComponentFactoryResolver, Renderer2, Injector, ApplicationRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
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
    this.checkIfTimeSelectedAlreadyPast();
    this.cdr.detectChanges();
  }


    
  checkIfTimeSelectedAlreadyPast() {
    if (this.fields.metaData && this.fields.metaData['checkIfTimeSelectedAlreadyPast']) {
      this.form.controls[this.fields.key].valueChanges.subscribe((value) => {
         if(new Date().getTime() - new Date(value).getTime() > 0) {
            this.form.controls[this.fields.metaData['key']].setErrors({'required':true});
         } else {
          this.form.controls[this.fields.metaData['key']].setErrors({'required':false});
         }
      });
    }
  }
  
  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
    } else {
      if (this.form.controls[this.fields.key].value) {
        this.preselect = new Date(this.form.controls[this.fields.key].value);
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
    if(event){
      if (typeof event === 'string') {
        event = new Date(event);
      }
      this.preselect = event;
      this.form.controls[this.fields.key].setValue(this.preselect);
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

  get placeHolderValue () {
    return this.preselect ? this.preselect : null;
  }
}