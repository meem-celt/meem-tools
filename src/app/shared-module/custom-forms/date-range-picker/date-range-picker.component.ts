import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import subDays  from 'date-fns/subDays';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-date-range-picker',
  templateUrl: './date-range-picker.component.html',
  styleUrls: ['./date-range-picker.component.scss']
})
export class DateRangePickerComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  today = new Date();
  tempDate = subDays(this.today, 7).toISOString().split('T')[0].concat(',', this.today.toISOString().split('T')[0]);

  bsConfig: Partial<BsDatepickerConfig>;
  datepickerOpen: boolean = false;

  disabledValue: string;

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
    this.bsConfig = Object.assign({},
      {
        containerClass: 'theme-default date-range-picker-text',
        rangeInputFormat: 'DD MMM \'YY',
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
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }


  ngAfterViewInit() {
    this.fields["queryOperator"] = "__range";
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        this.datePickerRangeRef.nativeElement.value=null

      }
    });
    this.dataShare.getToggleCloseDatePicker().subscribe(event => {
      if (this.datepicker) {
        this.datepicker.hide();
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    if (changes && changes.preselect) {
      this.form.controls[this.fields.key].setValue(changes.preselect.currentValue[0].toISOString().split('T')[0] + "," + changes.preselect.currentValue[1].toISOString().split('T')[0]);
    }
  }

  onValueChange(event) {
    let value = null
    if(event){
      value = new Date(event[0].getTime() - event[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(event[1].getTime() - event[1].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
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
      this.disabledValue = Utility.dateFormatting(this.form.controls[this.fields.key].value);
    }
  }
}
