import { Component, Input, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, EmbeddedViewRef, EventEmitter, Output, ComponentFactoryResolver, Renderer2, Injector, ApplicationRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsDatepickerConfig, BsDaterangepickerDirective } from 'ngx-bootstrap/datepicker';
import { TimepickerSingleAppendComponent } from '../timepicker-single-append/timepicker-single-append.component';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { InputFieldConfig } from '../../_config/input-field.config';

@Component({
  selector: 'app-single-date-picker-with-timepicker',
  templateUrl: './single-date-picker-with-timepicker.component.html',
  styleUrls: ['./single-date-picker-with-timepicker.component.scss'],
  entryComponents: [TimepickerSingleAppendComponent]
})

export class SingleDatePickerWithTimePickerComponent implements AfterViewInit {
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
  appendTime = null;
  setHeight: string = 'h40';
  onValueChangeDate: any;

  constructor(private dataShare: DataShareService,
    private resolver: ComponentFactoryResolver,
    private renderer: Renderer2,
    private injector: Injector,
    private appRef: ApplicationRef,
    private _bsDatePicker: BsDatepickerConfig,
    private cdr: ChangeDetectorRef) {
    this.bsConfig = Object.assign({},
      {
        containerClass: `theme-default single-date-picker-text`,
        dateInputFormat: 'DD MMM \'YY hh:mm a',
        isAnimated: true,
        adaptivePosition: true,
        showWeekNumbers: false
      });
  }

  ngAfterViewInit() {
    this.getHeight();
    this.fields["queryOperator"] = "";
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val === null || val === undefined) {
        this.singleDatePickerRef.nativeElement.value = null;
      } else {
        this.preselect = val;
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

    this.dataShare.getTimepickerSingleAppendTime().subscribe(result => {
      if (result && result.hasOwnProperty('time') && result['time'] !== null) {
        this.appendTime = result;
        if (this.onValueChangeDate) {
          this.onValueChange(this.onValueChangeDate, true);
        }
      }
    })

    this.cdr.detectChanges();
  }
  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect && changes.preselect.currentValue !== null && changes.preselect.currentValue !== undefined) {
      this.dateValue = changes.preselect.currentValue;
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
    } else {
      if (this.form.controls[this.fields.key].value) {
        this.preselect = new Date(this.form.controls[this.fields.key].value);
      } else {
        this.preselect = new Date();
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
      console.log(event, this.appendTime, 'abcd');
      if (this.appendTime && this.appendTime.hasOwnProperty('time') && this.appendTime.time !== null) {
        event.setHours(this.appendTime.time.getHours());
        event.setMinutes(this.appendTime.time.getMinutes());
        value = new Date(event.getTime()).toISOString();
      } else {
        this.bsConfig.isAnimated = false;
        value = new Date(event.getTime()).toISOString();
        setTimeout(() => {
          this.datepicker.show();
        }, 10);
      }
      this.form.controls[this.fields.key].setValue(value);
    }
  }

  closeable(event) {
    this.datepickerOpen = false;
    if (!event) {
      this.datepickerOpen = true;
      this.isOpened.next(this.datepickerOpen);

      const factory = this.resolver.resolveComponentFactory(TimepickerSingleAppendComponent);
      const componentRef = factory.create(this.injector);
      this.appRef.attachView(componentRef.hostView);
      const domElem = (componentRef.hostView as EmbeddedViewRef<any>).rootNodes[0] as HTMLElement;

      this.renderer.appendChild(document.getElementsByClassName('bs-datepicker-container')[0], domElem);
    }
    this.dataShare.toggleIsDirectiveClose(event);
  }
  setDisabledValue() {
    if (this.form.controls[this.fields.key]) {
      this.disabledValue = Utility.dateFormatting(this.form.controls[this.fields.key].value);
    }
  }
  get isSameComponent() {
    return this.fields.controlType === InputFieldConfig.singleDatePickerWithTimePicker;
  }
}