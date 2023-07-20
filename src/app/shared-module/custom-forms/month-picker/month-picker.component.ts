import { Component, Input, AfterViewInit, SimpleChanges, ChangeDetectorRef, ViewChild, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDatepickerViewMode, BsDatepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { startOfMonth } from 'date-fns/esm';

@Component({
  selector: 'app-month-picker',
  templateUrl: './month-picker.component.html',
  styleUrls: ['./month-picker.component.scss']
})
export class MonthPickerComponent implements OnInit, AfterViewInit {
  @Input() darkTheme: boolean;
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  preselect = startOfMonth(new Date());
  bsConfig: Partial<BsDatepickerConfig>;
  datepickerOpen: boolean = false;
  inputValue: string = new Date().toISOString().split('T')[0];
  minMode: BsDatepickerViewMode = 'month';
  @ViewChild('mp') datepicker: BsDatepickerDirective;
  disabledValue: string;
  bsValue: any;
  initialValue: any;
  constructor(private dataShare: DataShareService,
    private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef) {
  }

  ngOnInit() {
    this._bsDatePicker.containerClass = 'theme-default month-picker-text';
    if(this.fields.metaData && this.fields.metaData.hasOwnProperty('dateFormat')){
      this._bsDatePicker.dateInputFormat = this.fields.metaData['dateFormat'];
    }else {
      this._bsDatePicker.dateInputFormat = 'MMM \'YY';
    }
    this._bsDatePicker.isAnimated = true;
    this._bsDatePicker.adaptivePosition = false;
    this._bsDatePicker.showWeekNumbers = false;
    this._bsDatePicker.minMode = this.minMode;
    this._bsDatePicker.monthLabel = 'MMM';
    if (this.fields?.["metaData"]?.["adaptivePosition"]) {
      this._bsDatePicker.adaptivePosition = true;
    }
  }

  ngAfterViewInit() {
    this.fields["queryOperator"] = "";
    this.dataShare.getDropDownStateForFilter().subscribe(res => {
      if (res && !this.datepickerOpen) {
        this.datepicker.hide()
      }
    });
    this.dataShare.getToggleCloseDatePicker().subscribe(event => {
      if (this.datepicker) {
        this.datepicker.hide();
      }
    });
    this.setDefaultValue()
    this.cdr.detectChanges();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.fields?.currentValue?.value) {
      const value = changes.fields.currentValue.value;
      this.inputValue = Utility.monthFormatting(value)
    }
  }

  setDefaultValue() {
    setTimeout(() => {
      if (!this.form.controls[this.fields.key].value) {
        const value = new Date(this.preselect.getTime() - this.preselect.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
        this.initialValue = this.preselect;
        this.inputValue = Utility.monthFormatting(value);
        this.form.controls[this.fields.key].setValue(value);
      } else {
        this.initialValue = new Date(this.form.controls[this.fields.key].value);
      }
    }, 250);
  }

  onValueChange(event) {
    let value = null
    if (event) {
      value = new Date(event.getTime() - event.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
    }
    this.form.controls[this.fields.key].setValue(value);
  }

  closeable(event) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }
}
