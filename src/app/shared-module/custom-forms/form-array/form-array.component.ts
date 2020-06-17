import { Component, Input, AfterViewInit, SimpleChanges, ɵConsole, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';
@Component({
  selector: 'app-form-array',
  templateUrl: './form-array.component.html',
  styleUrls: ['./form-array.component.scss']
})
export class FormArrayComponent implements AfterViewInit {
  @Input() form: FormGroup;
  @Input() arrayGroup: FormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  array: FormArray;
  formArray: FormArray;
  section = 1;
  formArr = [];
  public keyValueArr: FormArray;
  public keyValue: FormGroup;
  heading;
  hedingInfo;
  @Output() keyValuesTargeting = new EventEmitter();
  @Output() dayPartTargeting = new EventEmitter();
  @Output() timeZone = new EventEmitter();
  @Output() isDayPartTargetingValid = new EventEmitter();


  constructor(private fieldCS: FieldControlService, private fb: FormBuilder) {

  }

  ngAfterViewInit() {
    this.array = new FormArray([]);
    if (!this.form.get(this.formArrayName) && this.formArrayName) {
      this.form.addControl(this.formArrayName, this.array)
      this.addItem()
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    // console.log(this.formFields, "this1", this.form, "thsi1", this.formArrayName)
  }

  get arrayControls(): FormArray { return this.form.get(this.formArrayName) as FormArray; }

  addItem() {
    this.array = this.form.get(this.formArrayName) as FormArray;
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
  }

  deleteItem(index) {
    this.array = this.form.get(this.formArrayName) as FormArray;
    if (this.array.controls[index].value['positionType'] && this.array.controls[index].value['positionType'].name === 'MIDROLL') {
      let midrollIndex = this.array.controls[index].value['midrollIndex'];
      if (midrollIndex) {
        let indexValue = this.array['Midroll'].indexOf(midrollIndex);
        this.array['Midroll'].splice(indexValue, 1);
      }
    }
    this.array.removeAt(index)
  }

  getKeyValuePair(event) {
    this.keyValuesTargeting.emit(event);
  }

  getDayTimeValues(event) {
    this.dayPartTargeting.emit(event);
  }

  getTimeZoneValue($event) {
    this.timeZone.emit($event);
  }

  isDayPartFormValid($event) {
    this.isDayPartTargetingValid.emit($event);
  }

}
