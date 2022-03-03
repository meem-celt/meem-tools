import { Component, Input, AfterViewInit, SimpleChanges, ChangeDetectorRef, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDatepickerViewMode, BsDatepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-month-picker',
  templateUrl: './month-picker.component.html',
  styleUrls: ['./month-picker.component.scss']
})
export class MonthPickerComponent implements AfterViewInit {
  @Input() theme: string;
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  bsConfig: Partial<BsDatepickerConfig>;
  datepickerOpen: boolean = false;
  inputValue: string = new Date().toISOString().split('T')[0];
  minMode: BsDatepickerViewMode = 'month';
  @ViewChild('mp') datepicker: BsDatepickerDirective;
  darkTheme: boolean;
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
    this._bsDatePicker.adaptivePosition = true;
    this._bsDatePicker.showWeekNumbers = false;
    this._bsDatePicker.minMode = this.minMode;
    this._bsDatePicker.monthLabel = 'MMM';
  }

  ngAfterViewInit() {
    this.darkTheme = this.theme == 'dark' ? true : false;
    this.fields["queryOperator"] = "";
    if (this.fields.value && this.fields.value.split(',').length == 1) {
      const value = new Date(new Date(this.fields.value).getTime() - new Date(this.fields.value).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.inputValue = value;
    }
    this.form.controls[this.fields.key].setValue(this.inputValue);
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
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
    this.cdr.detectChanges();
  }

  ngOnChanges(changes: SimpleChanges) {
    let value = null;
    if (changes && changes.preselect) {
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
      this.inputValue = value;
      this.initialValue = changes.preselect.currentValue;
    }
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

  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.monthFormatting(this.form.controls[this.fields.key].value);
    }
  }
}
