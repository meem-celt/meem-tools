import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, Output, EventEmitter, ComponentFactoryResolver, Injector, ApplicationRef, EmbeddedViewRef, Renderer2 } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { TimepickerAppendComponent } from '../timepicker-append/timepicker-append.component';
import { DataShareService } from 'src/app/_services/dataShare.service';
import subDays from 'date-fns/subDays';
import { Utility } from 'src/app/_helper/utils';
import { InputFieldConfig } from '../../_config/input-field.config';

@Component({
  selector: 'app-date-range-picker-with-timepicker',
  templateUrl: './date-range-picker-with-timepicker.component.html',
  styleUrls: ['./date-range-picker-with-timepicker.component.scss'],
  entryComponents: [TimepickerAppendComponent]
})
export class DateRangePickerWithTimepickerComponent implements AfterViewInit {
  @Output() public isOpened = new EventEmitter<boolean>(false);
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  @Input() datepickerOpen: boolean = false;

  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;

  today = new Date();
  startTime = new Date();
  endTime = new Date();
  tempDate = subDays(this.today, 7).toISOString().split('T')[0].concat(',', this.today.toISOString().split('T')[0]);

  bsConfig: Partial<BsDatepickerConfig>;

  disabledValue: string;
  setHeight: string = 'h40';
  onValueChangeDate: any;
  showDropDown = false;

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
    this.bsConfig = Object.assign({},
      {
        containerClass: `theme-default date-range-picker-text`,
        rangeInputFormat: 'DD MMM \'YY HH:mm a',
        isAnimated: true,
        rangeSeparator: ' - ',
        adaptivePosition: true,
        showWeekNumbers: false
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
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
    } else {
      if (this.form.controls[this.fields.key].value) {
        this.preselect = this.form.controls[this.fields.key].value;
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
      // Set Start and End Time
      if (typeof event === 'string') {
        event = event.split(',')
        event[0] = new Date(event[0]);
        event[1] = new Date(event[1]);
      }

      event[0].setHours(this.startTime.getHours());
      event[0].setMinutes(this.startTime.getMinutes());
      event[0].setSeconds(this.startTime.getSeconds());

      event[1].setHours(this.endTime.getHours());
      event[1].setMinutes(this.endTime.getMinutes());
      event[1].setSeconds(this.endTime.getSeconds());

      this.preselect = event;
      this.form.controls[this.fields.key].setValue(this.preselect);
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
}
