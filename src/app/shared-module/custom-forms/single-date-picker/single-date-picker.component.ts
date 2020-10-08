import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, EventEmitter, Output } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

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
  
  inputValue: string = new Date().toISOString().split('T')[0];
  dateValue: any;

  disabledValue: string;
  setHeight: string = 'h40';


  constructor(private dataShare: DataShareService,
    private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef) {
      this._bsDatePicker.dateInputFormat = 'DD MMM \'YY';
      this._bsDatePicker.isAnimated = true;
      this._bsDatePicker.adaptivePosition = true;
      this._bsDatePicker.showWeekNumbers = false;
      this._bsDatePicker.minMode = 'day';
      this._bsDatePicker.containerClass = 'theme-default single-date-picker-text'
  }

  ngAfterViewInit() {
    this.getHeight();
    this.fields["queryOperator"] = "";
    if (this.fields.value && this.fields.value.split(',').length == 1) {
      const value = new Date(new Date(this.fields.value).getTime() - new Date(this.fields.value).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.dateValue = value;
    } else {
      const value = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.dateValue = value;
    }

    this.form.controls[this.fields.key].setValue(this.dateValue);
    this.cdr.detectChanges();

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        this.singleDatePickerRef.nativeElement.value=null
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
  }

  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect) {
      this.dateValue = changes.preselect.currentValue;
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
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

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.setHeight = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  onValueChange(event) {
    let value = null
    if(event){
      value = new Date(event.getTime() - event.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
    }
    this.form.controls[this.fields.key].setValue(value);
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
    }
  }
}
