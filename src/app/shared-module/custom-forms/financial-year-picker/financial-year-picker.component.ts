import { Component, Input, AfterViewInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDatepickerViewMode, BsDatepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { addYears, isFuture, isPast, subDays } from 'date-fns/esm';

@Component({
  selector: 'app-financial-year-picker',
  templateUrl: './financial-year-picker.component.html',
  styleUrls: ['./financial-year-picker.component.scss']
})
export class FinancialYearPickerComponent implements AfterViewInit {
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
    private cdr: ChangeDetectorRef, private preferences: PrefrencesService) {
      this.preferences.getPreferences().subscribe(result => {
        const fy_index = result.findIndex(x => x['name'] === "fiscal_year_start_month");
        if (result[fy_index]) {
          this.startMonth = result[fy_index]['value'];
        }
      });
  }

  ngOnInit() {
    this._bsDatePicker.containerClass = 'theme-default month-picker-text';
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
      if (this.fields.metaData.defaultValue == 'Current Year') {
        if (isFuture(new Date(new Date().getFullYear(), (this.startMonth - 1), 1))) {
          value = addYears(value, -1);
        }
      }
      this.onValueChange(value);
    }
    this.cdr.detectChanges();
  }

  onValueChange(event) {
    let value = null
    if (event) {
      let start = new Date(event.getFullYear(), (this.startMonth - 1), 1);
      start = new Date(start.getTime() - start.getTimezoneOffset() * 60 * 1000);
      let end = addYears(subDays(start, 1), 1);
      value = start.toISOString().split('T')[0] + ',' + end.toISOString().split('T')[0]
    }
    if (value == null) {
      this.datePickerRef.nativeElement.value = null;
    } else {
      const startYear = `${new Date(value.split(',')[0]).getFullYear()}`;
      const endYear = startYear + 1;
      this.datePickerRef.nativeElement.value = `FY ${startYear} - ${endYear}`;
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
