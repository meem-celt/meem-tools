import { Component, Input, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-single-date-picker',
  templateUrl: './single-date-picker.component.html',
  styleUrls: ['./single-date-picker.component.scss']
})

export class SingleDatePickerComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() preselect: any;
  @ViewChild('singleDatePicker', {"static":false}) singleDatePickerRef: ElementRef;
  bsConfig: Partial<BsDatepickerConfig>;
  datepickerOpen: boolean = false;

  constructor(private dataShare: DataShareService,
    private _bsDatePicker: BsDatepickerConfig) {
      this._bsDatePicker.dateInputFormat = 'DD MMM \'YY';
      this._bsDatePicker.containerClass = 'theme-default';
      this._bsDatePicker.isAnimated = true;
      this._bsDatePicker.adaptivePosition = true;
      this._bsDatePicker.showWeekNumbers = false;
  }

  ngAfterViewInit() {
    this.fields["queryOperator"] = "";

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        this.singleDatePickerRef.nativeElement.value=null

      }
    });
  }

  ngOnChanges(changes) {
    let value = null;
    if (changes && changes.preselect) {
      value = new Date(changes.preselect.currentValue.getTime() - changes.preselect.currentValue.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
      this.form.controls[this.fields.key].setValue(value);
    }
  }

  onValueChange(event) {
    let value = null
    if(event){
      value = new Date(event.getTime() - event.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0]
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
