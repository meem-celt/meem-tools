import { Component, Input, AfterViewInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDatepickerViewMode, BsDatepickerDirective } from 'ngx-bootstrap/datepicker';
import { addYears } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-year-picker',
  templateUrl: './year-picker.component.html',
  styleUrls: ['./year-picker.component.scss']
})
export class YearPickerComponent implements AfterViewInit {
  @ViewChild('singleDatePicker') datePickerRef: ElementRef;
  @ViewChild('mp') datepicker: BsDatepickerDirective;
  @Input() darkTheme: boolean;
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() horizontalOrientation: boolean;
  preselect: any;
  bsConfig: Partial<BsDatepickerConfig>;
  datepickerOpen: boolean = false;
  inputValue: string = new Date().toISOString().split('T')[0];
  minMode: BsDatepickerViewMode = 'year';
  bsValue: any;
  initialValue: any;
  startMonth = 4;

  constructor(private dataShare: DataShareService, private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this._bsDatePicker.containerClass = 'theme-default year-picker-text';
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty('dateFormat')) {
      this._bsDatePicker.dateInputFormat = this.fields.metaData['dateFormat'];
    } else {
      this._bsDatePicker.dateInputFormat = 'YYYY';
    }
    this._bsDatePicker.isAnimated = true;
    this._bsDatePicker.adaptivePosition = false;
    this._bsDatePicker.showWeekNumbers = false;
    this._bsDatePicker.minMode = this.minMode;
    this._bsDatePicker.yearLabel = 'YYYY';
  }

  ngAfterViewInit() {
    this.dataShare.getToggleCloseDatePicker().subscribe(event => {
      if (this.datepicker) {
        this.datepicker.hide();
      }
    });
    if (this.fields?.metaData?.defaultValue) {
      let value = new Date();
      if (this.fields.metaData.defaultValue == 'Last Year') {
        value = addYears(value, -1);
      }
      this.onValueChange(value);
    }
    this.cdr.detectChanges();
  }

  onValueChange(event: any) {
    let value = null;
    let start: Date;
    if (event) {
      start = new Date(event.getFullYear(), (this.startMonth - 1), 1);
      start = new Date(start.getTime() - start.getTimezoneOffset() * 60 * 1000);
      value = start.toISOString().split('T')[0];
    }
    if (value === null) {
      this.datePickerRef.nativeElement.value = null;
    } else {
      const startYear = new Date(start).getFullYear();
      this.datePickerRef.nativeElement.value = `${startYear}`;
    }
    this.form.controls[this.fields.key].setValue(value);
  }

  closeable(event: any) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }
}
