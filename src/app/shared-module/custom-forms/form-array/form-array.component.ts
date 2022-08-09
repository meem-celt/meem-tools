import { Component, Input, AfterViewInit, SimpleChanges, ɵConsole, OnInit, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup, UntypedFormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';
import { DataShareService } from 'src/app/_services/dataShare.service';
@Component({
  selector: 'app-form-array',
  templateUrl: './form-array.component.html',
  styleUrls: ['./form-array.component.scss']
})
export class FormArrayComponent implements AfterViewInit {
  @Input() form: UntypedFormGroup;
  @Input() arrayGroup: UntypedFormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  @Input() mini: boolean;
  array: UntypedFormArray;
  formArray: UntypedFormArray;
  section = 1;
  formArr = [];
  public keyValueArr: UntypedFormArray;
  public keyValue: UntypedFormGroup;
  heading;
  hedingInfo;
  @Output() keyValuesTargeting = new EventEmitter();
  @Output() dayPartTargeting = new EventEmitter();
  @Output() timeZone = new EventEmitter();
  @Output() isDayPartTargetingValid = new EventEmitter();


  constructor(private fieldCS: FieldControlService,private dataShare: DataShareService) {

  }

  ngAfterViewInit() {
    this.array = new UntypedFormArray([]);
    if (!this.form.get(this.formArrayName) && this.formArrayName) {
      this.form.addControl(this.formArrayName, this.array)
      this.addItem()
    }

    this.dataShare.getTargetingReset().subscribe(res => {
      if (res['isReset'] && (res['formName'] === 'frequencyCapping' || res['formName'] === 'frequencytable')) {
        this.array = this.form.get(res['formName']) as UntypedFormArray;
        let length = this.array.value.length;
        for (let i = 0; i <= length - 1; i++) {
          this.array.removeAt(0);
        }
        let valueLength = res['data'].length;
        for (let i = 0; i <= valueLength - 1; i++) {
          this.addItem();
        }
        this.array.controls.forEach((form, index) => {
          Object.keys(res['data'][index]).forEach(el => {
            if (el in this.form.controls[res['formName']]['controls'][index].controls) {
              this.form.controls[res['formName']]['controls'][index].controls[el].setValue(res['data'][index][el]);
            }
          })
        });
        this.dataShare.toggleTargetingReset({ 'isReset': false, 'data': res['data'], 'formName': res['formName'] });
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    // console.log(this.formFields, "this1", this.form, "thsi1", this.formArrayName)
  }

  get arrayControls(): UntypedFormArray { return this.form.get(this.formArrayName) as UntypedFormArray; }

  addItem() {
    this.array = this.form.get(this.formArrayName) as UntypedFormArray;
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
  }

  deleteItem(index) {
    this.array = this.form.get(this.formArrayName) as UntypedFormArray;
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
