import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup, UntypedFormArray, UntypedFormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';
import { DataShareService } from 'src/app/_services/dataShare.service';
@Component({
  selector: 'app-key-value',
  templateUrl: './key-value.component.html',
  styleUrls: ['./key-value.component.scss']
})
export class KeyValueComponent implements OnInit {
  @Input() form: UntypedFormGroup;
  @Input() arrayGroup: UntypedFormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  @Input() mini: boolean;
  @Output() keyValues = new EventEmitter();
  array: UntypedFormArray;
  formArray: UntypedFormArray;
  section = 0;
  formArr = [];
  isFirstSectionDel = false;

  constructor(private fieldCS: FieldControlService, private fb: UntypedFormBuilder, private dataShare: DataShareService) { }

  ngOnInit() {
    Object.keys(this.form.value).map(el => {
      this.section += 1;
      this.array = this.form.get(el) as UntypedFormArray;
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

  createKeyValue(): UntypedFormGroup {
    if (Object.keys(this.form.controls).length !== 0) {
      return this.form.get(this.formArrayName)['controls'][0];
    }
  }

  addItem(id) {
    this.array = this.form.get(id) as UntypedFormArray;
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
    this.keyValues.emit(this.formArr);
  }

  deleteItem(id, index) {
    this.array = this.form.get(id) as UntypedFormArray;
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
    this.array = this.form.get(id) as UntypedFormArray;
    this.array.removeAt(0);
    if (this.formFields) {
      this.array.push(this.fieldCS.toFormGroup(this.formFields));
    }
    this.keyValues.emit(this.formArr);
  }

  removeSection(id) {
    this.form.removeControl(id);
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
      if ( value && value.id !== keyForm.key.newKey) {
        keyForm.key = { 'newKey': value.id, 'oldKey': keyForm.key.newKey };
      }
    } else {
      if(value) {
        keyForm.key = { 'newKey': value.id, 'oldKey': value.id };
      }
    }
  }

  onChange() {
    this.keyValues.emit(this.formArr);
  }


}
