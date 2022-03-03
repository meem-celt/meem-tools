import { Component, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDaterangepickerDirective, BsDatepickerConfig, BsDatepickerViewMode } from 'ngx-bootstrap/datepicker';
import { subDays, endOfMonth } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-month-range-picker',
  templateUrl: './month-range-picker.component.html',
  styleUrls: ['./month-range-picker.component.scss']
})
export class MonthRangePickerComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  @Input() darkTheme = false;
  @Input() horizontalOrientation = false;
  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  today = new Date();
  tempDate = subDays(this.today, 7).toISOString().split('T')[0].concat(',', this.today.toISOString().split('T')[0]);

  bsConfig: Partial<BsDatepickerConfig>;
  datepickerOpen: boolean = false;
  minMode: BsDatepickerViewMode = 'month';

  disabledValue: string;

  constructor(private dataShare: DataShareService) {
    this.bsConfig = Object.assign({},
      {
        containerClass: 'theme-default month-range-picker-text',
        rangeInputFormat: 'MMM \'YY',
        rangeSeparator: ' - ',
        adaptivePosition: true,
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
    }
    this.dataShare.toggleIsDirectiveClose(event);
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

    if (this.fields.metaData && this.fields.metaData.defaultValue) {
      let defaultmonthRange = [];
      if (this.fields.metaData.defaultValue === 'last year') {
        defaultmonthRange = [new Date(new Date().getFullYear() - 1, new Date().getMonth() + 1, 1), new Date()];
      } else {
        defaultmonthRange = [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()];
      }
      const startMonth = `${new Date(defaultmonthRange[0]).toLocaleString('default', { month: 'short' })} '${new Date(defaultmonthRange[0]).getUTCFullYear() % 100}`;
      const endMonth = `${new Date(defaultmonthRange[1]).toLocaleString('default', { month: 'short' })} '${new Date(defaultmonthRange[1]).getUTCFullYear() % 100}`;
      this.datePickerRangeRef.nativeElement.value = `${startMonth} - ${endMonth}`;
      this.onValueChange(defaultmonthRange);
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
  }

  getDateValue() {
    if (this.form.controls[this.fields.key]) {
      return this.form.controls[this.fields.key].value;
    } else {
      return this.tempDate;
    }
  }

  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.monthFormatting(this.form.controls[this.fields.key].value);
    }
  }
}
