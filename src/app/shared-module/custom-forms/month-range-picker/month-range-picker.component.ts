import { Component, Input, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsDaterangepickerDirective, BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import { addDays, endOfMonth, startOfMonth } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { addMonths } from 'date-fns/esm';

@Component({
  selector: 'app-month-range-picker',
  templateUrl: './month-range-picker.component.html',
  styleUrls: ['./month-range-picker.component.scss']
})
export class MonthRangePickerComponent implements OnInit, AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() preselect: any;
  @Input() darkTheme = false;
  @Input() horizontalOrientation = false;
  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;

  bsConfig: Partial<BsDatepickerConfig>;
  datepickerOpen: boolean = false;
  minMode: BsDatepickerViewMode = 'month';

  disabledValue: string;
  minDate: Date;
  maxDate: Date;

  constructor(private dataShare: DataShareService, private cdr: ChangeDetectorRef) {
    this.bsConfig = Object.assign({},
      {
        containerClass: 'theme-default month-range-picker-text',
        rangeInputFormat: 'MMM \'YY',
        rangeSeparator: ' - ',
        adaptivePosition: false,
        showWeekNumbers: false,
        monthLabel: 'MMM',
        minMode: this.minMode,
        isAnimated: true
      });
  }

  closeable(event) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
    } else {
      this.form.controls[this.fields.key].markAsTouched();
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }

  ngOnInit() {
    if (this.fields?.["metaData"]?.["adaptivePosition"]) {
      this.bsConfig.adaptivePosition = true;
    }
  }

  ngAfterViewInit() {
    this.fields["queryOperator"] = "__range";
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        this.datePickerRangeRef.nativeElement.value=null
      } else {
        const startMonth = `${new Date(val.split(',')[0]).toLocaleString('default', { month: 'short' })} '${new Date(val.split(',')[0]).getUTCFullYear() % 100}`;
        const endMonth = `${new Date(val.split(',')[1]).toLocaleString('default', { month: 'short' })} '${new Date(val.split(',')[1]).getUTCFullYear() % 100}`;
        this.datePickerRangeRef.nativeElement.value = `${startMonth} - ${endMonth}`;;
        val && val?.split(',')?.[0] && val?.split(',')?.[1] ? this.preselect = [new Date(val.split(',')[0]), new Date(val.split(',')[1])] : '';
      }
    });
    this.dataShare.getToggleCloseDatePicker().subscribe(event => {
      if (this.datepicker) {
        this.datepicker.hide();
      }
    });
    this.dataShare.getDropDownStateForFilter().subscribe(res => {
      if (res && !this.datepickerOpen) {
        this.datepicker.hide();
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    if (this.fields.metaData) {
      if (this.fields.metaData.hasOwnProperty('defaultValue') && !this.form['isEditForm']) {
        let defaultmonthRange = [];
        let date = addDays(new Date(), -1);
        if (this.fields.metaData?.['takeTodayDefault']) {
          date = new Date();
        }
        if (this.fields.metaData.defaultValue === 'last year') {
          defaultmonthRange = [new Date(date.getFullYear() - 1, date.getMonth() + 1, 1), date];
        } else if (typeof this.fields.metaData.defaultValue == 'number') {
          let previousMonth = addMonths(date, (-1 * this.fields.metaData.defaultValue));
          defaultmonthRange = [new Date(previousMonth.getFullYear(), previousMonth.getMonth(), 1), date];
        } else {
          defaultmonthRange = [new Date(date.getFullYear(), date.getMonth(), 1), date];
        }
        const startMonth = `${new Date(defaultmonthRange[0]).toLocaleString('default', { month: 'short' })} '${new Date(defaultmonthRange[0]).getUTCFullYear() % 100}`;
        const endMonth = `${new Date(defaultmonthRange[1]).toLocaleString('default', { month: 'short' })} '${new Date(defaultmonthRange[1]).getUTCFullYear() % 100}`;
        this.datePickerRangeRef.nativeElement.value = `${startMonth} - ${endMonth}`;
        this.onValueChange(defaultmonthRange);
      }
      if (this.fields.metaData.maxDateRange) {
        this.bsConfig.maxDateRange = this.fields.metaData.maxDateRange;
      }
      if (this.fields.metaData.minDate) {
        let minDate: Date;
        if (this.fields.metaData.minDate === 'today') {
          minDate = new Date();
        } else {
          minDate = new Date(this.fields.metaData.minDate);
        }
        this.minDate = startOfMonth(minDate);
      }
      if (this.fields.metaData.maxDate) {
        let maxDate: Date;
        if (this.fields.metaData.maxDate === 'today') {
          maxDate = new Date();
        } else {
          maxDate = new Date(this.fields.metaData.maxDate);
        }
        this.maxDate = endOfMonth(maxDate);
      }
      this.cdr.detectChanges();
    }
  }

  ngOnChanges(changes) {
    if (changes && changes.preselect) {
      this.form.controls[this.fields.key].setValue(changes.preselect.currentValue[0].toISOString().split('T')[0] + "," + changes.preselect.currentValue[1].toISOString().split('T')[0]);
    }
  }

  onValueChange(event) {
    if(this.datepickerOpen) {
      this.form.controls[this.fields.key].markAsTouched();
    }
    let value = null
    if(event){
      value = new Date(event[0].getTime() - event[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(endOfMonth(event[1]).getTime() - endOfMonth(event[1]).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
    }
    this.form.controls[this.fields.key].setValue(value);
    this.form.controls[this.fields.key].markAsDirty();
  }

  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.monthFormatting(this.form.controls[this.fields.key].value);
    }
  }
}
