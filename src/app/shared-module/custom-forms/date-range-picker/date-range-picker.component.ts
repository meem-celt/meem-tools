import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, Output, EventEmitter, Injector, Renderer2 } from '@angular/core';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { addDays, toDate, format, subDays, startOfWeek } from 'date-fns/esm';
import { ParentComponent } from '../../parent/parent.component';
import { BehaviorSubject } from 'rxjs';

interface BsDatePickerStoreView {
  date: Date,
  mode: keyof { 'day', 'month', 'year'}
}
interface BsDatePickerStoreData {
  view:BsDatePickerStoreView
}

@Component({
  selector: 'app-date-range-picker',
  templateUrl: './date-range-picker.component.html',
  styleUrls: ['./date-range-picker.component.scss'],
})

export class DateRangePickerComponent extends ParentComponent implements AfterViewInit {
  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;
  @Output() isOpened = new EventEmitter<boolean>(false);
  @Input() preselect: any;
  @Input() datepickerOpen: boolean = false;
  @Input() darkTheme = false;
  @Input() horizontalOrientation = false;
  today = new Date();
  tempDate = subDays(this.today, 7).toISOString().split('T')[0].concat(',', this.today.toISOString().split('T')[0]);
  appendTime = null;
  defaultMinDate: Date;
  defaultMaxDate: Date;
  minDate: Date;
  maxDate: Date;
  bsConfig: Partial<BsDatepickerConfig>;
  disabledValue = '';
  setHeight: string = 'h40';
  isDatePickerRange = false;
  editValue: string[];
  firstChange = true;
  placement = 'bottom';
  lastKnownViewDate: any;
  selectedDates: { date: Date; tooltipText: string; }[];
  dateCustomClasses: { date: Date; classes: string[]; }[];
  payload: any = {};
  showEventLegend: boolean = false;
  showLegends: boolean = false;

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private service: ApiService,
    private injector: Injector,
    private renderer2: Renderer2) {
      super(injector);
      this.bsConfig = Object.assign({}, {
        containerClass: 'theme-default date-range-picker-text',
        rangeInputFormat: 'DD MMM \'YY',
        isAnimated: true,
        rangeSeparator: ' - ',
        adaptivePosition: false,
        showWeekNumbers: false,
        showPreviousMonth: false,
        customTodayClass: 'custom-today-class'
      });
  }

  closeable(event) {
    if (!event && this.showLegends) {
      let datePickerContainerElement = document.getElementsByTagName('bs-daterangepicker-container');
      let datePickerTextElement = document.getElementsByClassName('date-range-picker-text');
      if (this.showEventLegend) {
        this.renderer2.addClass(datePickerContainerElement[0], 'eventCircle');
        this.renderer2.addClass(datePickerTextElement[0], 'eventCircleContainer');
      } else {
        this.renderer2.addClass(datePickerContainerElement[0], 'slotCircle');
        this.renderer2.addClass(datePickerTextElement[0], 'slotCircleContainer');
      }
    }
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
      this.isOpened.next(this.datepickerOpen);
    } else {
      this.form.controls[this.fields.key].markAsTouched();
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }

  ngOnInit() {
    this.showLegends = this.isLegendVisible();
    if (this.fields["metaData"]["placement"]) {
      this.placement = this.fields["metaData"]["placement"];
    }
    if (this.fields["metaData"]["left90"]) {
      this.bsConfig.containerClass += ' datepicker-left-90';
    }
    if (this.fields["metaData"]["right30"]) {
      this.bsConfig.containerClass += ' datepicker-right-90';
    }
    if (this.fields["metaData"]["left120"]) {
      this.bsConfig.containerClass += ' datepicker-left-120';
    }
    if (this.fields["metaData"]["customClass"]) {
      this.bsConfig.containerClass += this.fields["metaData"]["customClass"];
    }
    if (this.fields["metaData"]["adaptivePosition"]) {
      this.bsConfig.adaptivePosition = true;
    }
    if (this.fields["metaData"]["maxDate"]) {
      switch (this.fields["metaData"]["maxDate"]) {
        case "today":
          this.maxDate = new Date();
          break;
        case Number(this.fields["metaData"]["maxDate"]):
            this.maxDate = addDays(toDate(new Date()), Number(this.fields["metaData"]["maxDate"]));
            break;  
      }
      this.maxDate.setHours(0,0,0,0);
      this.defaultMaxDate = this.maxDate;
    }
    if (this.fields["metaData"]["minDate"] && !this.form['isEditForm']) {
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
    if (this.fields["metaData"]["showPreviousMonth"]) {
      this.bsConfig.showPreviousMonth = true;
    }
    if (this.fields.metaData.defaultValue) {
      if (this.fields.metaData.defaultValue === 'Today') {
        this.preselect = [new Date(), new Date()];
      }
      if (this.fields.metaData.defaultValue === 'Last Week') {
        this.preselect = [startOfWeek(addDays(new Date(), -1)), new Date()];
      }
      if (this.preselect) {
        const startDay = format(new Date(this.preselect[0]), "dd MMM") + '\'' + format(new Date(this.preselect[0]), "yy");
        const endDay = format(new Date(this.preselect[1]), "dd MMM") + '\'' + format(new Date(this.preselect[1]), "yy");
        this.datePickerRangeRef.nativeElement.value = `${startDay} - ${endDay}`;
        this.onValueChange(this.preselect);
      }
    }
    this.getValueByShareService();
  }

  onOpenCalendar(container) {
    const store = container._store.source as BehaviorSubject<BsDatePickerStoreData>;
    store.subscribe((data) => {
      const date = data.view.date as Date;
      if (!this.lastKnownViewDate || this.lastKnownViewDate.toDateString() !== date.toDateString()) {
        if (data.view.mode === 'day') {
          this.lastKnownViewDate = date;
          this.getDates();
        }
      }
    });
  }

  getDates() {
    if (!this.lastKnownViewDate) {
      this.lastKnownViewDate = new Date();
    }
    let firstDate = format(new Date(this.lastKnownViewDate), 'yyyy-MM-dd');
    let lastDate = format(new Date(this.lastKnownViewDate.getFullYear(), this.lastKnownViewDate.getMonth() + 2, 0), 'yyyy-MM-dd');
    let leadId = sessionStorage.getItem("lead");
    this.payload = {
      ...this.payload,
      dateRange: `${firstDate},${lastDate}`,
      leadId
    }
    if (this.showLegends && this.payload?.event && !this.payload?.page && !this.payload?.property && this.payload?.dateRange && this.payload?.leadId) {
      this.service.getEventDates(this.payload).subscribe((data: any) => {
        this.showEventLegend = true;
        this.dateCustomClasses = data?.result.map((date: any) => {
          return {
            date: new Date(date), classes: ['border border-warning rounded-circle']
          }
        })
        this.bsConfig.dateTooltipTexts = this.selectedDates;
        this.datepicker.setConfig();
      })
    } else if (this.showLegends && (this.payload?.event && this.payload?.page && this.payload?.property && this.payload?.dateRange && this.payload?.leadId)) {
      this.service.getSlotsAvailability(this.payload).subscribe((data: any) => {
        this.showEventLegend = false;
        this.dateCustomClasses = data?.result.map((date: any) => {
          return {
            date: new Date(date), classes: ['border border-warning rounded-circle']
          }
        })
        this.bsConfig.dateTooltipTexts = this.selectedDates;
        this.datepicker.setConfig();
      })
    }
  }

  ngAfterViewInit() {
    this.fields?.metaData?.['lookupKeys']?.length && this.listenToFieldChanges();
    this.getHeight();
    this.checkIsDatePickerRange();
    if (this.fields.key === "dateRange") {
      this.fields["queryOperator"] = "";
    } else {
      this.fields["queryOperator"] = "__range";
    }
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (this.form['isEditForm'] && this.firstChange) {
        this.editValue = val;
        this.firstChange = false;
      }
      if (val === null && this.datePickerRangeRef) {
        this.datePickerRangeRef.nativeElement.value = null;
        this.preselect = null;
      }
      this.setDisabledValue();
      this.checkMinMaxValidations();
    });
    this.dataShare.getToggleCloseDatePicker().subscribe(event => {
      if (this.datepicker) {
        this.datepicker.hide();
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
    this.setByDefaultValue();
    this.disableFieldOnUpdate();
    this.checkIfTimeSelectedAlreadyPast();
    this.setDefaultToCurrentMonthOrLastYear();

    this.cdr.detectChanges();
  }

  ngOnChanges(changes) {
    if (changes && changes.preselect) {
      this.form.controls[this.fields.key].setValue(changes.preselect.currentValue[0].toISOString().split('T')[0] + "," + changes.preselect.currentValue[1].toISOString().split('T')[0]);
    }
    if (changes && changes.datepickerOpen) {
      this.datepickerOpen = changes.datepickerOpen.currentValue;
      if (this.datepickerOpen) {
        this.datepicker.show();
      } else {
        this.datepicker.hide();
      }
    }
    this.cdr.detectChanges();
  }

  checkMinMaxValidations() {
    if (this.form.controls[this.fields.key].value) {
      if (!this.checkMinValidation(this.fields, this.form, this.editValue?.[0] ? new Date(this.editValue[0]) : null, this.minDate, new Date(this.form.controls[this.fields.key].value.split(',')[0]))) {
        this.checkMaxValidation(this.fields, this.form, this.editValue?.[1] ? new Date(this.editValue[1]) : null, this.maxDate, new Date(this.form.controls[this.fields.key].value.split(',')[1]));
      }
    }
  }

  getValueByShareService() {
    if (this.fields?.metaData?.enableShareData) {
      this.dataShareService.getSessionValue().subscribe(res => {
        if (res && this.fields?.metaData?.hasOwnProperty('evalBySharingData') && this.fields.metaData['evalBySharingData']?.['eval']) {
            eval(this.fields.metaData['evalBySharingData']['eval']);
        }
        if (res && this.fields?.metaData?.setDynamicMinMaxValidation) {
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
          if (this.fields.metaData.setDynamicMinMaxValidation?.minField && res.data[this.fields.metaData.setDynamicMinMaxValidation.minField]) {
            let minDate = new Date(res.data[this.fields.metaData.setDynamicMinMaxValidation.minField]);
            this.minDate = this.defaultMinDate ? new Date(Math.max(...[this.defaultMinDate.getTime(), minDate.getTime()])) : minDate;
          }
          if (this.fields.metaData.setDynamicMinMaxValidation?.maxField && res.data[this.fields.metaData.setDynamicMinMaxValidation.maxField]) {
            let maxDate = new Date(res.data[this.fields.metaData.setDynamicMinMaxValidation.maxField]);
            this.maxDate = this.defaultMaxDate ? new Date(Math.min(...[this.defaultMaxDate.getTime(), maxDate.getTime()])) : maxDate;
          }
          setTimeout(() => {
            this.checkMinMaxValidations();
          }, 500);
        }
      });
    }
  }

  setDefaultToCurrentMonthOrLastYear() {
    if (this.fields.metaData?.setDefaultRange) {
      let defaultmonthRange = [];
      let yesterday = addDays(new Date(), -1);
      if (this.fields.metaData.defaultValue === 'last year') {
        defaultmonthRange = [new Date(yesterday.getFullYear() - 1, yesterday.getMonth() + 1, 1), yesterday];
      } else {
        defaultmonthRange = [new Date(yesterday.getFullYear(), yesterday.getMonth(), 1), yesterday];
      }
      const startMonth = `${new Date(defaultmonthRange[0]).toLocaleString('default', { month: 'short' })} '${new Date(defaultmonthRange[0]).getUTCFullYear() % 100}`;
      const endMonth = `${new Date(defaultmonthRange[1]).toLocaleString('default', { month: 'short' })} '${new Date(defaultmonthRange[1]).getUTCFullYear() % 100}`;
      this.datePickerRangeRef.nativeElement.value = `${startMonth} - ${endMonth}`;
      this.onValueChange(defaultmonthRange);
    }
  }

  checkIsDatePickerRange() {
    if (this.fields['controlType'] === "datepickerRange") {
      this.isDatePickerRange = true;
    }
  }

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.setHeight = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  // Function to populate date range values from another field.
  setValueIfFieldHasLookUp() {
    if (this.form.controls[this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']]) {
      this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.subscribe((value) => {
        if (value) {
          let lookUp = this.fields.metaData['lookUp'];
          let params = `?fields=${lookUp['range_keys']['start_date']},${lookUp['range_keys']['end_date']}`;
          this.service.getBaseURL(lookUp['lookUpUrl'] + value.id.toString() + '/' + params).subscribe(result => {
            this.onValueChange([new Date(result[lookUp['range_keys']['start_date']]), new Date(result[lookUp['range_keys']['end_date']])]);
          })
        }
      });
    }
  }

  onValueChange(event) {
    if (this.datepickerOpen) {
      this.form.controls[this.fields.key].markAsTouched();
    }
    let value = null
    if (event && Array.isArray(event)) {
      value = new Date(event[0].getTime() - event[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(event[1].getTime() - event[1].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
      this.form.controls[this.fields.key].setValue(value);
    } else {
      this.form.controls[this.fields.key].setValue(null);
    }
    this.form.controls[this.fields.key].markAsDirty();
    this.cdr.detectChanges();
  }

  getDateValue() {
    if (this.form.controls[this.fields.key]) {
      if (this.preselect === undefined && this.form.controls[this.fields.key].value) {
        const dates = this.form.controls[this.fields.key].value.split(",")
        this.preselect = dates.length === 1 ? [new Date(dates[0]), new Date(dates[0])] : [new Date(dates[0]), new Date(dates[1])];
      }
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

  checkIfDisabled() {
    if (this.fields && this.fields.metaData && this.fields.metaData['isDisabled']) {
      this.setDisabledValue();
      this.fields.disabled = true;
      this.form.controls[this.fields.key].disable();
    }
  }

  setByDefaultValue() {
    if (this.fields && this.fields.key && this.fields.metaData && this.fields.metaData['setDefaultData'] && this.form && this.form.controls[this.fields.key] && !this.form['isEditForm']) {
      let meta = this.fields.metaData['setDefaultData'];
      if (this.form.controls[meta['lookUpKey']]) {
        this.form.controls[meta['lookUpKey']].valueChanges.subscribe(val => {
          if (val) {
            const lookUpId = this.form.controls[meta['lookUpKey']].value.id;
            this.service.getBaseURL(meta['lookUpUrl'] + lookUpId).subscribe(res => {
              if (res && res.results.length > 0 && meta['range_keys'] && meta['range_keys']['start_date'] && meta['range_keys']['end_date'] && res.results[0][meta['range_keys']['start_date']] && res.results[0][meta['range_keys']['end_date']]) {
                this.form.controls[this.fields.key].setValue(res.results[0][meta['range_keys']['start_date']] + "," + res.results[0][meta['range_keys']['end_date']]);
                this.checkIfDisabled();
              }
            });
          } else {
            this.fields.disabled = false;
            this.form.controls[this.fields.key].enable();
            this.form.controls[this.fields.key].setValue(null); 
          }
        });
      }
    }
  }

  disableFieldOnUpdate() {
    this.form.controls[this.fields.key].statusChanges.subscribe(res => {
      if (res === 'DISABLED') {
        this.fields.disabled = true;
        this.setDisabledValue();
      }
    });
  }

  checkIfTimeSelectedAlreadyPast() {
    if (this.fields.metaData && this.fields.metaData['checkIfTimeSelectedAlreadyPast']) {
      const meta = this.fields.metaData['checkIfTimeSelectedAlreadyPast'];
      const lookUpKey = this.fields.metaData['checkIfTimeSelectedAlreadyPast']['lookUpKey'];
      if (lookUpKey) {
        this.form.controls[lookUpKey].valueChanges.subscribe((value) => {
          const val = this.form.controls[this.fields.key].value;
          if (val) {
            const startDate = val.split(',')[0];
            if (meta['checkIfStartDateInPast'] && this.form['isEditForm']) {
              if (new Date().getTime() - new Date(startDate).getTime() >= 0) {
                this.form.controls[this.fields.key].setErrors({ 'incorrect': true, 'customError': meta['errorMessage'] });
              } else {
                this.form.controls[this.fields.key].setErrors(null);
              }
            }
          }
        });
      }
    }
  }

  listenToFieldChanges() {
    this.fields?.metaData?.['lookupKeys']?.forEach((field: any) => {
      this.form.controls?.[field].valueChanges.subscribe((val: any) => {
        this.payload = {
          ...this.payload,
          [field]: val?.name
        }
        this.getDates();
      })
    })
  }
}
