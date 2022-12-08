import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-text-area',
  templateUrl: './text-area.component.html',
  styleUrls: ['./text-area.component.scss']
})
export class TextAreaComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() darkTheme = false;
  valueEntered = true;
  rows = 5;

  constructor(private cdr: ChangeDetectorRef, private fieldCS: FieldControlService) { }

  ngAfterViewInit() {
    if (this.fields.metaData?.rows) {
      this.rows = this.fields.metaData?.rows;
    }
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
    }
    if (this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = this.fields.metaData.type;
    }

    if (this.form.controls[this.fields.key].value) {
      if (typeof (this.form.controls[this.fields.key].value) === 'number') {
        //checking if value has decimal value or not
        const value = this.form.controls[this.fields.key].value % 1 === 0 ? this.form.controls[this.fields.key].value : (this.form.controls[this.fields.key].value).toFixed(2);
        this.form.controls[this.fields.key].setValue(value);
      }
    }
    this.checkIfTimeSelectedAlreadyPast();
    this.cdr.detectChanges();
  }

  onInput(event) {
    this.form.controls[this.fields.key].setValue(event.target.value);
    this.form.controls[this.fields.key].markAsTouched();
  }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }

  setFieldMandatoryBasedOnTime(val, value) {
    if (new Date().getTime() - new Date(value).getTime() > 0) {
      this.form.controls[this.fields.key].setErrors({ 'required': true });
      this.form.controls[this.fields.key].setValue(val);
      this.fields['required'] = true;
    } else {
      this.form.controls[this.fields.key].setValidators(null);
      this.form.controls[this.fields.key].setValue(val);
      this.fields['required'] = false;
    }
  }

  checkIfTimeSelectedAlreadyPast() {
    if (this.fields.metaData && this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['checkIfTimeSelectedAlreadyPast']) {
      if(this.fields.metaData['lookUp']['lookUpKey'] && this.form['isEditForm'] && this.form && this.form.controls && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value) {
        const value = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value;
        const val = this.form.controls[this.fields.key].value;
        this.setFieldMandatoryBasedOnTime(val,value);
      }
      this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.subscribe((value) => {
        const val = this.form.controls[this.fields.key].value;
        this.setFieldMandatoryBasedOnTime(val,value);
      });
    }
  }
}
