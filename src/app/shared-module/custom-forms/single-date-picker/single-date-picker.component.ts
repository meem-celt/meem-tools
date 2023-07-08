import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, EventEmitter, Output, Injector } from '@angular/core';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { ParentComponent } from '../../parent/parent.component';
@Component({
  selector: 'app-single-date-picker',
  templateUrl: './single-date-picker.component.html',
  styleUrls: ['./single-date-picker.component.scss']
})
export class SingleDatePickerComponent extends ParentComponent implements AfterViewInit {
  @ViewChild('singleDatePicker') singleDatePickerRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  @Output() isOpened = new EventEmitter<boolean>(false);
  @Input() preselect: any;
  @Input() datepickerOpen: boolean = false;
  @Input() darkTheme = false;
  @Input() horizontalOrientation = false;
  bsConfig: Partial<BsDatepickerConfig>;
  dateValue: any;
  disabledValue: string;
  setHeight: string = 'h40';
  minDate: Date;
  editValue: Date;

  constructor(private dataShare: DataShareService,
    private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef,
    private injector: Injector) {
    super(injector);
    this._bsDatePicker.minMode = 'day';
    this.bsConfig = Object.assign({}, {
      containerClass: 'theme-default date-range-picker-text',
      rangeInputFormat: 'DD MMM \'YY',
      isAnimated: true,
      rangeSeparator: ' - ',
      adaptivePosition: true,
      showWeekNumbers: false,
      showPreviousMonth: false,
      customTodayClass: 'custom-today-class',
    });
  }
  ngAfterViewInit() {
    this.getHeight();
    this.fields["queryOperator"] = "";
    setTimeout(() => {
      if (this.form['isEditForm']) {
        this.editValue = this.form.controls[this.fields.key].value;
      }
    }, 50);
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val === null || val === undefined) {
        this.singleDatePickerRef.nativeElement.value = null;
      }
      this.preselect = val;
      if (this.form.controls[this.fields.key].value) {
        this.checkMinValidation(this.fields, this.form, this.editValue ? new Date(this.editValue) : null, this.minDate, new Date(this.form.controls[this.fields.key].value), true)
      }
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    this.dataShare.getDropDownStateForFilter().subscribe(res => {
      if (res && !this.datepickerOpen) {
        this.datepicker.hide();
      }
    });
    this.dataShare.getToggleCloseDatePicker().subscribe(event => {
      if (this.datepicker) {
        this.datepicker.hide();
      }
    });

    setTimeout(() => {
      this.setDefaultValue();
      this.checkForDisabledField();
    }, 500);

    if (this.fields.metaData && this.fields.metaData['minDate']) {
      switch (this.fields.metaData['minDate']) {
        case "today":
          this.minDate = new Date();
          break;
        default:
          if (this.form.controls[this.fields.metaData['minDate']]) {
            this.form.controls[this.fields.metaData['minDate']].valueChanges.subscribe(result => {
              this.minDate = new Date(result);
              this.minDate.setHours(0, 0, 0, 0);
            });
          }
          break;
      }
      if (this.minDate) {
        this.minDate.setHours(0, 0, 0, 0);
      }
    }
    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      this.dateValue = changes.preselect.currentValue;
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
    } else {
      if (this.form?.controls?.[this.fields.key]?.value) {
        this.preselect = new Date(this.form.controls[this.fields.key].value);
        this.checkForDisabledField();
      }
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

  setDefaultValue() {
    if (this.fields.metaData && this.fields.metaData.defaultValue && !this.form['isEditForm']) {
      if (this.form && this.form.controls && this.form.controls[this.fields.key] && !this.form.controls[this.fields.key].value) {
        const defaultValue = new Date();
        this.onValueChange(defaultValue);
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
    if (this.datepickerOpen) {
      this.form.controls[this.fields.key].markAsTouched();
    }
    if (event !== this.form.controls[this.fields.key].value) {
      let value = null
      if (event && !isNaN(event.getTime())) {
        if (typeof event === 'string') {
          event = new Date(event);
        }
        value = new Date(event.getTime() - event.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
        this.preselect = event;
        this.form.controls[this.fields.key].setValue(event);
        this.form.controls[this.fields.key].markAsDirty();
      }
    }
  }

  closeable(event) {
    this.datepickerOpen = false;
    if (!event) {
      Utility.addRemoveEventListener(true);
      this.datepickerOpen = true;
      this.isOpened.next(this.datepickerOpen);
    } else {
      Utility.addRemoveEventListener();
      this.form.controls[this.fields.key].markAsTouched();
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }
  
  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.dateFormatting(this.form.controls[this.fields.key].value);
    }
  }

  checkForDisabledField() {
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      this.form.controls[this.fields.key].disable();
      this.fields.disabled = true;
      this.setDisabledValue();
    }
  }
}