import { Component, OnInit, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-value-range',
  templateUrl: './value-range.component.html',
  styleUrls: ['./value-range.component.scss']
})
export class ValueRangeComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  @ViewChild('start', {static: false}) start: ElementRef;
  @ViewChild('end', {static: false}) end: ElementRef;
  
  constructor() {
  }
  
  ngAfterViewInit() {
    this.fields["queryOperator"] = "__range"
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
  }

}
