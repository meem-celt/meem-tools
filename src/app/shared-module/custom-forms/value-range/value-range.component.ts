import { Component, OnInit, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-value-range',
  templateUrl: './value-range.component.html',
  styleUrls: ['./value-range.component.scss']
})
export class ValueRangeComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  @ViewChild('start') start: ElementRef;
  @ViewChild('end') end: ElementRef;
  
  constructor() {
  }
  
  ngAfterViewInit() {
    this.fields["queryOperator"] = this.fields.metaData && this.fields.metaData['isSingleQueryOperator'] ?  "_range" : '__range';
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        this.start.nativeElement.value = null;
        this.end.nativeElement.value = null;
      }
    });
  }

  getPlaceHolder(index) {
    return this.fields['placeHolder'].split(',')[index];
  }

  setValue(value, index) {
    let formValue;
    if (this.form.controls[this.fields.key].value) {
      formValue = this.form.controls[this.fields.key].value;
    } else {
      formValue = [null, null];
    }
    formValue[index] = value;
    this.form.controls[this.fields.key].setValue(formValue);
    if ((formValue[0] && formValue[1] && Number(formValue[0]) > Number(formValue[1])) || !formValue[0] || !formValue[1]) {
      // check if start value is greater than end value or one of the value is null , then disable the form.
      this.form.controls[this.fields.key].disable();
    } else {
      this.form.controls[this.fields.key].enable();
    }
  }
}
