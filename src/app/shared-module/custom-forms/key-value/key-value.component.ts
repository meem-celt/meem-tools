import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';
import { th } from 'date-fns/locale';

@Component({
  selector: 'app-key-value',
  templateUrl: './key-value.component.html',
  styleUrls: ['./key-value.component.scss']
})
export class KeyValueComponent implements OnInit {
  @Input() form: FormGroup;
  @Input() arrayGroup: FormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  @Output() keyValues = new EventEmitter();
  array: FormArray;
  formArray: FormArray;
  section = 0;
  formArr = [];
  isFirstSectionDel = false;

  constructor(private fieldCS: FieldControlService, private fb: FormBuilder) { }

  ngOnInit() {
    Object.keys(this.form.value).map(el => {
      this.section += 1;
      this.array = this.form.get(el) as FormArray;
      this.formArr.push({ 'id': el, 'data': this.form.get(el)['controls'], 'section': this.section });
    });
    const value = this.form.get(this.formArrayName)['controls'][0].value;
    if (value === null) {
      if (this.formFields) {
        this.array.push(this.fieldCS.toFormGroup(this.formFields));
        this.array.removeAt(0);
      }
    }
    this.keyValues.emit(this.formArr);
  }

  createKeyValue(): FormGroup {
    if (Object.keys(this.form.controls).length !== 0) {
      return this.form.get(this.formArrayName)['controls'][0];
    }
  }

  // addKeyValue(): void {
  //   this.keyValueArr = this.keyValue.get('keyValueArr') as FormArray;
  //   this.keyValueArr.push(this.createKeyValue());
  // }

  addItem(id) {
    this.array = this.form.get(id) as FormArray;
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
    this.keyValues.emit(this.formArr);
  }

  deleteItem(id, index) {
    this.array = this.form.get(id) as FormArray;
    let keyRemoved = this.array.controls[index]['controls']['key']['metaData'].includedKey[0];
    if (keyRemoved) {
      this.array.controls.forEach((el, indexKey) => {
        if (indexKey !== index) {
          let arr = el['controls'].key.metaData.excludedKey;
          arr.splice(arr.indexOf(keyRemoved), 1);
        }
      });
    }
    this.array.removeAt(index);
    this.keyValues.emit(this.formArr);
  }

  addSection() {
    let id = uuid.v4();
    if (Object.keys(this.form.controls).length === 0) {
      id = 'keyValueTargeting';
      this.form.addControl('keyValueTargeting', this.fb.array([this.createKeyValue()]));
      this.section = 1;
    } else {
      this.section += 1;
      this.form.addControl(id, this.fb.array([this.createKeyValue()]));
    }
    this.formArr.push({ 'id': id, 'data': this.form.get(id)['controls'], 'section': this.section });
    this.array = this.form.get(id) as FormArray;
    this.array.removeAt(0);
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
    this.keyValues.emit(this.formArr);
  }

  removeSection(id) {
    this.form.removeControl(id);
    // let SectionData = this.formArr.filter((item) => {
    //   if(item.id === id){
    //     return(item);
    //   }
    // });
    // if(SectionData[0].section === 1) {
    //   this.isFirstSectionDel = true;
    // } else{
    //   this.isFirstSectionDel = false;
    // }
    this.formArr = this.formArr.filter((item) => item.id !== id);
    this.keyValues.emit(this.formArr);
  }

  geKey($event) {
    const value = $event[0];
    const keyForm = $event[1];
    if (keyForm.key) {
      if (keyForm.key.newKey && keyForm.key.oldKey) {
        if (keyForm.key.newKey !== keyForm.key.oldKey) {
          keyForm.controls['values'].setValue([]);
        }
      }
      if (value.id !== keyForm.key.newKey) {
        keyForm.key = { 'newKey': value.id, 'oldKey': keyForm.key.newKey };
      }
    } else {
      keyForm.key = { 'newKey': value.id, 'oldKey': value.id };
    }
  }

  onChange() {
    this.keyValues.emit(this.formArr);
  }


}
