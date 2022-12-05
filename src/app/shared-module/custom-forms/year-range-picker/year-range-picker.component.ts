import { Component, Input, ViewChild, ElementRef, AfterViewInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { startOfYear, endOfYear } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-year-range-picker',
  templateUrl: './year-range-picker.component.html',
  styleUrls: ['./year-range-picker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class YearRangePickerComponent implements AfterViewInit {
  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() darkTheme = false;
  @Input() horizontalOrientation = false;
  bsConfig: Partial<BsDatepickerConfig> = {
    containerClass: 'theme-default month-range-picker-text',
    rangeInputFormat: 'YYYY',
    rangeSeparator: ' - ',
    adaptivePosition: true,
    showWeekNumbers: false,
    minMode: 'year',
    isAnimated: true
  };;
  datepickerOpen: boolean = false;
  disabledValue: string;
  minDate: Date;
  maxDate: Date;

  constructor(private dataShare: DataShareService) { }

  ngAfterViewInit(): void {
    this.fields["queryOperator"] = "__range";
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val == null) {
        this.datePickerRangeRef.nativeElement.value = null;
      } else {
        const startYear = `${new Date(val.split(',')[0]).getFullYear()}`;
        const endYear = `${new Date(val.split(',')[1]).getFullYear()}`;
        this.datePickerRangeRef.nativeElement.value = `${startYear} - ${endYear}`;
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    if (this.fields.metaData) {
      if (this.fields.metaData.defaultValue) {
        let defaultmonthRange = [];
        defaultmonthRange = [new Date(new Date().getFullYear() - this.fields.metaData.defaultValue, 0, 1), new Date()];
        const startYear = `${defaultmonthRange[0].getFullYear()}`;
        const endYear = `${defaultmonthRange[1].getFullYear()}`;
        this.datePickerRangeRef.nativeElement.value = `${startYear} - ${endYear}`;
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
        this.minDate = startOfYear(minDate);
      }
      if (this.fields.metaData.maxDate) {
        let maxDate: Date;
        if (this.fields.metaData.maxDate === 'today') {
          maxDate = new Date();
        } else {
          maxDate = new Date(this.fields.metaData.maxDate);
        }
        this.maxDate = endOfYear(maxDate);
      }
    }
  }

  onValueChange(event) {
    if (this.datepickerOpen) {
      this.form.controls[this.fields.key].markAsTouched();
    }
    let value = null
    if (event) {
      value = new Date(startOfYear(event[0]).getTime() - startOfYear(event[0]).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(endOfYear(event[1]).getTime() - endOfYear(event[1]).getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
    }
    this.form.controls[this.fields.key].setValue(value);
  }

  closeable(event: boolean) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }

  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.yearFormatting(this.form.controls[this.fields.key].value);
    }
  }
}
