import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, Output, EventEmitter, ComponentFactoryResolver, Injector, ApplicationRef, EmbeddedViewRef, Renderer2 } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { TimepickerAppendComponent } from '../timepicker-append/timepicker-append.component';
import { DataShareService } from 'src/app/_services/dataShare.service';
import subDays from 'date-fns/subDays';
import { Utility } from 'src/app/_helper/utils';
import { InputFieldConfig } from '../../_config/input-field.config';

@Component({
  selector: 'app-date-range-picker-with-timepicker',
  templateUrl: './date-range-picker-with-timepicker.component.html',
  styleUrls: ['./date-range-picker-with-timepicker.component.scss'],
  entryComponents: [TimepickerAppendComponent]
})
export class DateRangePickerWithTimepickerComponent implements AfterViewInit {
  @Output() public isOpened = new EventEmitter<boolean>(false);
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  @Input() datepickerOpen: boolean = false;

  @ViewChild('datePickerRange') datePickerRangeRef: ElementRef;
  @ViewChild('dp') datepicker: BsDaterangepickerDirective;

  today = new Date();
  tempDate = subDays(this.today, 7).toISOString().split('T')[0].concat(',', this.today.toISOString().split('T')[0]);
  appendTime = null;

  bsConfig: Partial<BsDatepickerConfig>;

  disabledValue: string;
  setHeight: string = 'h40';
  onValueChangeDate: any;

  constructor(private dataShare: DataShareService,
    private resolver: ComponentFactoryResolver,
    private renderer: Renderer2,
    private injector: Injector,
    private appRef: ApplicationRef,
    private cdr: ChangeDetectorRef) {
    this.bsConfig = Object.assign({},
      {
        containerClass: `theme-default date-range-picker-text`,
        rangeInputFormat: 'DD MMM \'YY HH:mm a',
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
      this.isOpened.next(this.datepickerOpen);

      const factory = this.resolver.resolveComponentFactory(TimepickerAppendComponent);
      const componentRef = factory.create(this.injector);
      this.appRef.attachView(componentRef.hostView);
      const domElem = (componentRef.hostView as EmbeddedViewRef<any>).rootNodes[0] as HTMLElement;

      this.renderer.appendChild(document.getElementsByClassName('bs-datepicker-container')[0], domElem);
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }


  ngAfterViewInit() {
    this.getHeight();
    this.fields["queryOperator"] = "__range";
    
    if (this.fields.metaData["left90"]) {
      this.bsConfig.containerClass += ' datepicker-left-90';
    }
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val == null) {
        this.datePickerRangeRef.nativeElement.value = null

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

    this.dataShare.getTimepickerAppendTime().subscribe(result => {
      if (result && result.hasOwnProperty('startTime') && result.hasOwnProperty('endTime') &&
          result['startTime'] !== null && result['endTime'] !== null ) {
            this.appendTime = result;
            if (this.onValueChangeDate) {
              this.onValueChange(this.onValueChangeDate, true);
            }
          }
    })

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

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.setHeight = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  onValueChange(event, hide = false) {
    let value = null
    if (event) {
      this.onValueChangeDate = event;
      if (this.appendTime && this.appendTime.hasOwnProperty('startTime') && this.appendTime.startTime !== null
                              && this.appendTime.hasOwnProperty('endTime') && this.appendTime.endTime !== null) {
        event[0].setHours(this.appendTime.startTime.getHours());
        event[0].setMinutes(this.appendTime.startTime.getMinutes());
        event[1].setHours(this.appendTime.endTime.getHours());
        event[1].setMinutes(this.appendTime.endTime.getMinutes());
        value = new Date(event[0].getTime()).toISOString() + "," + new Date(event[1].getTime()).toISOString();
      } else {
        this.bsConfig.isAnimated = false;
        value = new Date(event[0].getTime() - event[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(event[1].getTime() - event[1].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
        setTimeout(() => {
          this.datepicker.show();
        }, 10);
      }
      this.form.controls[this.fields.key].setValue(value);
    }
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
      this.disabledValue = Utility.dateFormatting(this.form.controls[this.fields.key].value);
    }
  }

  get isSameComponent() {
    return this.fields.controlType === InputFieldConfig.datepickerRangeWithTimepicker;
  }
}
