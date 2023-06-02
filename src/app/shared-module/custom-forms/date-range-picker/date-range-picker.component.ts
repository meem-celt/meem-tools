import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, Output, EventEmitter, Injector, Renderer2, OnDestroy } from '@angular/core';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { addDays, toDate, format, subDays, startOfWeek } from 'date-fns/esm';
import { ParentComponent } from '../../parent/parent.component';
import { BehaviorSubject, combineLatest, debounceTime, startWith, Subscription } from 'rxjs';
import { FormatNumberCommasPipe } from 'src/app/_pipes/formatNumberCommas/format-number-commas.pipe';
import { id } from '@swimlane/ngx-datatable';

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

export class DateRangePickerComponent extends ParentComponent implements AfterViewInit, OnDestroy {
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
  dateCustomClasses: any[] = [];
  payload: any = {};
  showEventLegend: boolean = false;
  showLegends: boolean = false;
  eventAndSupplySubscription: Subscription;

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private service: ApiService,
    private injector: Injector,
    private renderer2: Renderer2,
    private formatNumberCommasPipe: FormatNumberCommasPipe,
    private renderer: Renderer2) {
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

    // if(!event) {
    //   const el = document.body.querySelector('.bs-media-container ');
    //   if(el?.childNodes) {
    //     el.childNodes.forEach(node => {
    //       const row = node.childNodes[0]['children'][1].childNodes[0].childNodes[1].childNodes
    //       row.forEach(days => {
    //         const day = days.children;

    //       })
    //     })
    //   }
    // }
    if (!event && this.showLegends) {
      this.renderLegends();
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

  renderLegends() {
    let datePickerContainerElement = document.getElementsByTagName('bs-daterangepicker-container');
    let datePickerTextElement = document.getElementsByClassName('date-range-picker-text');
    const legendContainer = this.renderer2.createElement('div')
    Object.entries(this.fields?.metaData?.legendContainerStyling).forEach(
      ([key, value]) => this.renderer2.setStyle(legendContainer, key, value)
    );
    const slotContainer = this.renderer2.createElement('div');
    Object.entries(this.fields?.metaData?.legendBoxStyling).forEach(
      ([key, value]) => this.renderer2.setStyle(slotContainer, key, value)
    );
    this.renderer2.setAttribute(slotContainer, 'class', 'slotContainer')
    this.fields?.metaData?.legendsToRender?.forEach((legend: any) => {
      const slotLegend1 = this.renderer2.createElement('div');
      Object.entries(legend?.legendStyling).forEach(
        ([key, value]) => this.renderer2.setStyle(slotLegend1, key, value)
      );
      const legendInfo1 = this.renderer2.createElement('div');
      const circleText1 = this.renderer2.createText('a');
      const circle1 = this.renderer2.createElement('div');
      Object.entries(legend?.legendCircleStyle).forEach(
        ([key, value]) => this.renderer2.setStyle(circle1, key, value)
      );
      this.renderer2.appendChild(slotLegend1, legendInfo1);
      this.renderer2.appendChild(circle1, circleText1);
      this.renderer2.appendChild(slotLegend1, circle1);
      const legendInfoText1 = this.renderer2.createText(legend?.legendText);
      this.renderer2.appendChild(legendInfo1, legendInfoText1);
      this.renderer2.appendChild(slotLegend1, legendInfo1);
      this.renderer2.appendChild(slotContainer, slotLegend1);
    })
    this.renderer2.appendChild(legendContainer, slotContainer);
    this.renderer2.appendChild(datePickerContainerElement[0], legendContainer);
    this.renderer2.addClass(datePickerContainerElement[0], 'slotCircle');
    this.renderer2.addClass(datePickerTextElement[0], 'slotCircleContainer');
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
    this.bsConfig.dateTooltipTexts = this.selectedDates;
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

  onClick(event) {
    if (event.target.tagName === 'SPAN') {
      console.log(event)
      event.target.setAttribute('title', 'Disabled because it\'s a holiday');
      let tooltip = this.renderer.createElement('div');
      this.renderer.appendChild(
        tooltip,
        this.renderer.createText('Availability | 1,231,231')
      );
  
      tooltip.setAttribute('container', 'body');
      this.renderer.setStyle(tooltip, 'position', 'absolute');
      this.renderer.setStyle(tooltip, 'width', 'max-content');

        // Subtracting 50px to center the tooltip.
      this.renderer.setStyle(tooltip, 'left', '-60px');
      this.renderer.setStyle(tooltip, 'bottom', '40px');
      this.renderer.setStyle(tooltip, 'border-radius', '6px');
      this.renderer.setStyle(tooltip, 'font-size', '14px');
      this.renderer.setStyle(tooltip, 'min-height', '38px');
      this.renderer.addClass(tooltip, 'tooltip');
      this.renderer.addClass(tooltip, 'ng-tooltip-show');
      this.renderer.addClass(tooltip, 'ng-tooltip');
      this.renderer.addClass(tooltip, 'ng-tooltip-top');
      this.renderer.addClass(tooltip, 'text-nowrap');
      this.renderer.appendChild(event.target, tooltip);
    }
  }

  onOpenCalendar(container) {
    const elements = document.body.querySelectorAll('.bs-datepicker-body table tbody');
    elements.forEach(el => {
      if (null !== el) {
        el.addEventListener('mouseover', this.onClick.bind(this));
      }
    });

    this.listenToFieldChanges();
    const store = container._store.source as BehaviorSubject<BsDatePickerStoreData>;
    store.subscribe((data) => {
      const date = new Date(data.view.date.getFullYear(), data.view.date.getMonth(), 1) as Date;
      if (!this.lastKnownViewDate || this.lastKnownViewDate.toDateString() !== date.toDateString()) {
        if (data.view.mode === 'day') {
          this.dateCustomClasses = [];
          this.lastKnownViewDate = date;
          this.listenToFieldChanges();
        }
      }
    });
  }

  ngAfterViewInit() {
    this.fields?.metaData?.['fieldChangeListener']?.length && this.listenToFieldChanges();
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
    this.fields?.metaData?.["fieldChangeListener"]?.forEach((el,index) => {
      if(index === 0) {
      let lookUpKeysChangeListener = {};
      el.listener.forEach((field: string) => {
        if (field && this.form?.controls?.[field]) {
          const initialValue = this.form.controls[field].value ?? null;
          lookUpKeysChangeListener[field] = this.form.controls[field].valueChanges.pipe(startWith(initialValue));
        }
      });
      this.changeListenerSubscriber = combineLatest(lookUpKeysChangeListener)
        .pipe(debounceTime(500))
        .subscribe(change => {
          this.payload = change;
          if (!this.lastKnownViewDate) {
            let date = new Date();
            this.lastKnownViewDate = new Date(date.getFullYear(), date.getMonth(), 1);
          }
          let firstDate = format(new Date(this.lastKnownViewDate), 'yyyy-MM-dd');
          let lastDate = format(new Date(this.lastKnownViewDate.getFullYear(), this.lastKnownViewDate.getMonth() + 2, 0), 'yyyy-MM-dd');
          let additionalKey = eval(this.fields?.metaData?.['additionalKeys']?.["valueGetter"]);
          this.payload = {
            ...this.payload,
            dateRange: `${firstDate},${lastDate}`,
            [this.fields?.metaData?.['additionalKeys']?.["key"]]: additionalKey
          };
          Object.entries(this.payload).forEach(
            ([key, value]: any) => {
              this.payload = {
                ...this.payload,
                [key]: typeof value == 'object' ? value?.name : value,
              }
            }
          );
          if(this.datepickerOpen) {
            this.eventAndSupplySubscription = this.service.getBaseURL(el.url + this.service.toQueryParams(this.payload)).subscribe((data: any) => {
              if (Array.isArray(data?.result) && data.result.length > 0 && data.result[0].hasOwnProperty('date')) {
                this.selectedDates = data.result.map(el => el = { 'date': new Date(el.date), 'tooltipText': 'Availability | ' + this.formatNumberCommasPipe.transform(el.available.toFixed(0)) });
                // this.bsConfig = Object.assign({}, { dateTooltipTexts: this.selectedDates });
                // this.datepicker?.setConfig();
                // this.cdr.detectChanges();
                setTimeout(() => {
                  const tooltips = document.body.querySelectorAll('.availableDates');
                  tooltips.forEach(ref => {
                    ref.addEventListener('mouseleave', () => {
                      ref.childNodes.forEach(el => {
                        if(el?.['classList']) {
                          ref.removeChild(el)
                        }
                      })
                    });
                    ref.addEventListener('mouseenter', () => {
                      let isTooltip = false;
                      ref.childNodes.forEach(el => {
                        if(el?.['classList']) {
                          isTooltip = true;
                          return;
                        }
                      });
                      if(!isTooltip) {
                        console.log(ref.clientWidth,ref.getBoundingClientRect())
                        console.log(ref)
                        
                        let tooltip = this.renderer.createElement('div');
                        
                        this.renderer.appendChild(
                          tooltip,
                          this.renderer.createText('Availability | 1,231,231')
                        );
                    
                        tooltip.setAttribute('container', 'body');
                        this.renderer.setStyle(tooltip, 'position', 'absolute');
                        this.renderer.setStyle(tooltip, 'width', 'max-content');
    
                          // Subtracting 50px to center the tooltip.
                        this.renderer.setStyle(tooltip, 'left', '-60px');
                        this.renderer.setStyle(tooltip, 'bottom', '40px');
                        this.renderer.setStyle(tooltip, 'border-radius', '6px');
                        this.renderer.setStyle(tooltip, 'font-size', '14px');
                        this.renderer.setStyle(tooltip, 'min-height', '38px');
                        this.renderer.addClass(tooltip, 'tooltip');
                        this.renderer.addClass(tooltip, 'ng-tooltip-show');
                        this.renderer.addClass(tooltip, 'ng-tooltip');
                        this.renderer.addClass(tooltip, 'ng-tooltip-top');
                        this.renderer.addClass(tooltip, 'text-nowrap');
                        this.renderer.appendChild(ref, tooltip);
                      
                      }
                    });
                    this.cdr.detectChanges();
                  })
                }, 1000);
              }
              eval(this.fields.metaData?.["dateCustomClassReset"]);
              if(this.dateCustomClasses.length === 0) {
                this.dateCustomClasses = this.dateCustomClasses.concat(eval(el.eval));
                this.cdr.detectChanges();
              }
            });
          }
        });
      }
    })
  }

  ngOnDestroy() {
    if (this.changeListenerSubscriber) {
      this.changeListenerSubscriber.unsubscribe();
    }
    if (this.eventAndSupplySubscription) {
      this.eventAndSupplySubscription.unsubscribe();
    }
  }
}