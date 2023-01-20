import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DateRangeTimePipe } from 'src/app/shared-module/_pipes/dateRangeTimePipe/dateRangeTime.pipe';
import { subDays } from 'date-fns/esm';
import { Utility } from 'src/app/_helper/utils';
import { InputFieldConfig } from '../../_config/input-field.config';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { addDays, toDate } from 'date-fns/esm';
import { startWith } from 'rxjs';

@Component({
  selector: 'app-date-range-picker-with-timepicker',
  templateUrl: './date-range-picker-with-timepicker.component.html',
  styleUrls: ['./date-range-picker-with-timepicker.component.scss']
})

export class DateRangePickerWithTimepickerComponent implements AfterViewInit {
  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  @ViewChild('dateRangeDialog') dateRangeDialog;
  @Output() public isOpened = new EventEmitter<boolean>(false);
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() preselect: any = [];
  @Input() datepickerOpen: boolean = false;
  modalRef: BsModalRef;
  today = new Date();
  tempDate = subDays(this.today, 7).toISOString().split('T')[0].concat(',', this.today.toISOString().split('T')[0]);
  bsConfig: Partial<BsDatepickerConfig>;
  disabledValue: string;
  setHeight: string = 'h40';
  onValueChangeDate: any;
  showDropDown = false;
  formattedValue;
  defaultMinDate: Date;
  defaultMaxDate: Date;
  minDate: Date;
  maxDate: Date;
  editValue: any[];

  constructor(private dataShare: DataShareService, private service: ApiService,
    private cdr: ChangeDetectorRef, private modalService: BsModalService) {
    this.bsConfig = Object.assign({},
      {
        containerClass: `theme-default date-range-picker-text`,
        rangeInputFormat: 'DD MMM \'YY HH:mm a',
        isAnimated: true,
        rangeSeparator: ' - ',
        adaptivePosition: true,
        showWeekNumbers: false,
        customTodayClass: 'custom-today-class'
      });
  }

  closeable(event) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
      this.isOpened.next(this.datepickerOpen);
    } else {
      this.form.controls[this.fields.key].markAsTouched();
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }

  ngAfterViewInit() {
    if (this.form['isEditForm'] && this.fields.value) {
      this.editValue = this.fields.value;
    }
    this.getHeight();
    this.fields["queryOperator"] = "__range";

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val === null || val === undefined) {
        this.formattedValue = null;
        this.disabledValue = null;
        if (this.datePickerRangeRef) {
          this.datePickerRangeRef.nativeElement.value = null;
        }
      } else {
        if ((val?.[0] && this.minDate && new Date(this.minDate) > new Date(val[0])) || 
          (val?.[1] && this.maxDate && new Date(this.maxDate) < new Date(val[1]))) {
          this.preselect = [];
          this.form.controls[this.fields.key].setValue(null);
        } else {
          this.preselect = val;
        }
        this.formattedValue = DateRangeTimePipe.prototype.transform(this.preselect);
      }
      this.checkMinMaxValidation();
    });
    if (this.fields.disabled) {
      this.setDisabledValue();
    }
    if (this.fields["metaData"]["minDate"]) {
      switch (this.fields["metaData"]["minDate"]) {
        case "today":
          this.minDate = new Date();
          break;
        case Number(this.fields["metaData"]["minDate"]):
          this.minDate = addDays(toDate(new Date()), Number(this.fields["metaData"]["minDate"]));
          break;    
      }
      this.minDate.setHours(0,0,0,0);
      this.defaultMinDate = this.minDate;
    }

    this.setMinMaxByLookUp();
    this.setMinMaxByLookUpUrl();
    this.setByDefaultValue();
    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      this.form.controls[this.fields.key].setValue(changes.preselect.currentValue);
    } else {
      if (this.form.controls[this.fields.key].value) {
        this.preselect = this.form.controls[this.fields.key].value;
        this.formattedValue = DateRangeTimePipe.prototype.transform(this.preselect);
      }
    }
  }

  checkMinMaxValidation() {
    let dateRange = this.form.controls[this.fields.key].value;
    if (dateRange) {
      let startDate = new Date(dateRange[0]);
      let endDate = new Date(dateRange[1]);
      let editStartDate = null;
      let editEndDate = null;
      if (this.editValue) {
        editStartDate = new Date(this.editValue[0]);
        editEndDate = new Date(this.editValue[1]);
      }
      if (this.minDate && this.minDate > startDate && (!editStartDate || editStartDate != startDate)) {
        this.form.setErrors({ 'customError': 'Start date cannot be before ' + this.minDate.toISOString().split('T')[0] + (editStartDate ? ' except ' + editStartDate.toISOString().split('T')[0] : '') });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'Start date cannot be before ' + this.minDate.toISOString().split('T')[0] + (editStartDate ? ' except ' + editStartDate.toISOString().split('T')[0] : '') });
        return;
      }
      if (this.maxDate && this.maxDate < endDate && (!editEndDate || editEndDate != endDate)) {
        this.form.setErrors({ 'customError': 'End date cannot be after ' + this.maxDate.toISOString().split('T')[0] + (editEndDate ? ' except ' + editEndDate.toISOString().split('T')[0] : '') });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'End date cannot be after ' + this.maxDate.toISOString().split('T')[0] + (editEndDate ? ' except ' + editEndDate.toISOString().split('T')[0] : '') });
        return;
      }
      this.form.setErrors(null);
      this.form.controls[this.fields.key].setErrors(null);
    }
  }

  setMinMaxByLookUp() {
    if (this.fields.metaData?.lookUp?.key) {
      this.form.controls[this.fields.metaData.lookUp.key].valueChanges.pipe(startWith('')).subscribe(result => {
        if (this.defaultMinDate) {
          this.minDate = this.defaultMinDate;
        } else {
          this.minDate = undefined;
        }
        if (this.defaultMaxDate) {
          this.maxDate = this.defaultMaxDate;
        } else {
          this.maxDate = undefined;
        }
        if (this.form.controls[this.fields.metaData.lookUp.key].value) {
          if (this.fields.metaData.lookUp?.minParam && this.form.controls[this.fields.metaData.lookUp.key].value[this.fields.metaData.lookUp.minParam]) {
            let minDate = new Date(this.form.controls[this.fields.metaData.lookUp.key].value[this.fields.metaData.lookUp.minParam]);
            this.minDate = this.defaultMinDate ? new Date(Math.max(...[this.defaultMinDate.getTime(), minDate.getTime()])) : minDate;
            this.minDate.setHours(0,0,0,0);
          }
          if (this.fields.metaData.lookUp?.maxParam && this.form.controls[this.fields.metaData.lookUp.key].value[this.fields.metaData.lookUp.maxParam]) {
            let maxDate = new Date(this.form.controls[this.fields.metaData.lookUp.key].value[this.fields.metaData.lookUp.maxParam]);
            this.maxDate = this.defaultMaxDate ? new Date(Math.min(...[this.defaultMaxDate.getTime(), maxDate.getTime()])) : maxDate;
            this.maxDate.setHours(23,59,0,0);
          }
        }
      });
    }
  }

  setMinMaxByLookUpUrl() {
    if (this.fields.metaData?.lookUpUrl?.key && this.fields.metaData?.lookUpUrl?.url) {
      this.form.controls[this.fields.metaData.lookUpUrl.key].valueChanges.pipe(startWith('')).subscribe(result => {
        if (this.defaultMinDate) {
          this.minDate = this.defaultMinDate;
        } else {
          this.minDate = undefined;
        }
        if (this.defaultMaxDate) {
          this.maxDate = this.defaultMaxDate;
        } else {
          this.maxDate = undefined;
        }
        if (this.form.controls[this.fields.metaData.lookUpUrl.key].value?.id) {
          this.service.getBaseURL(this.fields.metaData.lookUpUrl.url + this.form.controls[this.fields.metaData.lookUpUrl.key].value.id).subscribe(rangeResult => {
            if (rangeResult?.results?.length) {
              if (this.fields.metaData.lookUpUrl?.minParam && rangeResult.results[0][this.fields.metaData.lookUpUrl.minParam]) {
                let minDate = new Date(rangeResult.results[0][this.fields.metaData.lookUpUrl.minParam]);
                this.minDate = this.defaultMinDate ? new Date(Math.max(...[this.defaultMinDate.getTime(), minDate.getTime()])) : minDate;
                this.minDate.setHours(0,0,0,0);
              }
              if (this.fields.metaData.lookUpUrl?.maxParam && rangeResult.results[0][this.fields.metaData.lookUpUrl.maxParam]) {
                let maxDate = new Date(rangeResult.results[0][this.fields.metaData.lookUpUrl.maxParam]);
                this.maxDate = this.defaultMaxDate ? new Date(Math.min(...[this.defaultMaxDate.getTime(), maxDate.getTime()])) : maxDate;
                this.maxDate.setHours(23,59,0,0);
              }
            }
          });
        }
      });
    }
  }

  showDialog() {
    this.modalRef = this.modalService.show(this.dateRangeDialog, { id: 22, class: 'modal-date-picker modal-dialog-centered modal-md',  backdrop: false, keyboard: false });
    document.getElementsByClassName('modal-date-picker')[0].parentElement.style.zIndex = '1053';
  }

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.setHeight = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  onValueChange(event, opt?: string, onDateChange = false) {
    if (event && event.length === 2 && event[0] && event[1] && event[0].getTime() && event[1].getTime()) {
      if (onDateChange) {
        this.setDateRangeTime(this.form.controls[this.fields.key].value, this.preselect, event);
        this.form.controls[this.fields.key].setValue(this.preselect);
      } else {
        this.form.controls[this.fields.key].setValue(event);
        this.preselect = event;
      }
      this.form.controls[this.fields.key].markAsDirty();
      this.formattedValue = DateRangeTimePipe.prototype.transform(this.form.controls[this.fields.key].value);
      this.form.controls[this.fields.key].markAsTouched();
    }

    this.cdr.detectChanges();
  }

  getDateValue() {
    if (this.form.controls[this.fields.key]) {
      return this.form.controls[this.fields.key]['value'] ? this.form.controls[this.fields.key]['value'] : null;
    } else {
      return this.tempDate;
    }
  }

  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.dateTimeFormatting(this.form.controls[this.fields.key].value);
    }
  }

  checkIfDisabled() {
    if(this.fields && this.fields.metaData && this.fields.metaData['isDisabled']) {
      this.disableDateRange();
    }
  }

  disableDateRange() {
    this.setDisabledValue();
    this.fields.disabled = true;
    this.form.controls[this.fields.key].disable();
  }

  enableDateRange() {
    if(!this.fields?.metaData?.['isDisabled']) {
      this.fields.disabled = false;
      this.form.controls[this.fields.key].enable();
    }
  }

  setByDefaultValue() {
    if (this.fields && this.fields.key && this.fields.metaData && this.fields.metaData['setDefaultData'] && this.form && this.form.controls[this.fields.key] && !this.form['isEditForm']) {
      let meta = this.fields.metaData['setDefaultData'];
      if (this.form.controls[meta['lookUpKey']]) {
        this.form.controls[meta['lookUpKey']].valueChanges.subscribe(val => {
          this.enableDateRange();
          this.removeMinMaxDate()
          if (val) {
            const lookUpId = this.form.controls[meta['lookUpKey']].value.id || this.form.controls[meta['lookUpKey']].value;
            this.service.getBaseURL(meta['lookUpUrl'] + lookUpId).subscribe(res => {
              if (res && res.results && meta['range_keys'] && meta['range_keys']['start_date'] && meta['range_keys']['end_date']) {                
                let startDate = res.results[0][meta['range_keys']['start_date']];
                let endDate = res.results[0][meta['range_keys']['end_date']];

                if(meta?.pastDateDisabled) {
                  startDate = new Date(startDate) < new Date() ? new Date() : startDate;
                } 

                if(meta.setDefaultTime) {
                  this.form.controls[this.fields.key].setValue(this.setDefaultTime([(new Date(startDate)), (new Date(endDate))]))
                } else {
                  this.form.controls[this.fields.key].setValue([startDate, endDate]);
                }

                this.setMinMaxDate(meta, res.results[0]);
                this.checkIfDisabled();
                if(meta.enableKey) {
                  res.results[0][meta.enableKey]? this.enableDateRange(): this.disableDateRange();
                }
                this.form.controls[this.fields.key].markAsTouched();
              }
            });
          } else {
            if(!this.form.controls[this.fields.key].value) {
              this.form.controls[this.fields.key].setValue(null);
            }
          }
        });
      }
    }
  }

  setMinMaxDate(meta, data) {
    if(data?.[meta?.['minDateKey']]) {
      this.minDate = new Date(data?.[meta?.['minDateKey']]);
      
      if(meta?.pastDateDisabled) {
        this.minDate = new Date(data?.[meta?.['minDateKey']]) < new Date() ? new Date() : new Date(data?.[meta?.['minDateKey']]);
      } 
    }

    if(data?.[meta?.['maxDateKey']]) {
      this.maxDate = new Date(data?.[meta?.['maxDateKey']]);
    }
  }

  removeMinMaxDate() {
    this.minDate = undefined;
    this.maxDate = undefined;
  }

  get isSameComponent() {
    return this.fields.controlType === InputFieldConfig.datepickerRangeWithTimepicker;
  }

  setDateRangeTime(fieldValue, oldValue, newValue) {
    const oldValueCopy = oldValue;
    this.preselect = newValue;
    if(!fieldValue) {
      this.preselect = this.setDefaultTime(this.preselect);
    } else {
      this.preselect[0].setHours(oldValueCopy[0].getHours());
      this.preselect[0].setMinutes(oldValueCopy[0].getMinutes());
      this.preselect[0].setSeconds('00');
      this.preselect[1].setHours(oldValueCopy[1].getHours());
      this.preselect[1].setMinutes(oldValueCopy[1].getMinutes());
      this.preselect[1].setSeconds('00');
    }
  }

  setDefaultTime(preselect): any[] {
    preselect[0].setHours('00');
    preselect[0].setMinutes('00');
    preselect[0].setSeconds('00');
    preselect[1].setHours('23');
    preselect[1].setMinutes('59');
    preselect[1].setSeconds('00');
    return preselect;
  }
}
