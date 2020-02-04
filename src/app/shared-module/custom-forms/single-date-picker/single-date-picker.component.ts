import { Component, Input, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';

@Component({
  selector: 'app-single-date-picker',
  templateUrl: './single-date-picker.component.html',
  styleUrls: ['./single-date-picker.component.scss']
})

export class SingleDatePickerComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('singleDatePicker', {"static":false}) singleDatePickerRef: ElementRef;
  bsConfig: Partial<BsDatepickerConfig>;

  constructor() {
    this.bsConfig = Object.assign({},
      {
        containerClass: 'theme-default',
        rangeInputFormat: 'YYYY-MM-DD',
        isAnimated: true,
        rangeSeparator: ' | '
      });
  }

  ngAfterViewInit() {
    this.fields["queryOperator"] = "__lte"

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        this.singleDatePickerRef.nativeElement.value=null

      }
    });
  }

  onValueChange(event) {
    let value = null
    if(event){
      console.log('-----------------')
      // console.log(event)
      value = event.toISOString().split('T')[0]
    }
    this.form.controls[this.fields.key].setValue(value);
  }
}
