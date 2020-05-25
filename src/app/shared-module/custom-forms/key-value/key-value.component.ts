import { Component, Input, AfterViewInit, SimpleChanges, OnInit } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';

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
  array: FormArray;
  formArray : FormArray;
  section = 1;
  formArr = [];
  public keyValueArr:FormArray;
  public keyValue: FormGroup;

  constructor(private fieldCS: FieldControlService, private fb: FormBuilder) { }

    ngOnInit() {
      this.keyValue = this.fb.group({
       keyValueArr: this.fb.array([this.form.get(this.formArrayName)['controls'][0]])
      });
      this.formArr.push({'id':'keyValueArr', 'data': this.keyValue.get('keyValueArr')['controls'],'section':this.section});
      const form = this.form.get(this.formArrayName)['controls'];
      if(form.length >= 1) {
        Object.keys(form).forEach(index => {
          if (index !== '0') {
             const value = this.form.get(this.formArrayName)['controls'][index].value;
             this.array = this.keyValue.get('keyValueArr') as FormArray;
             if (this.formFields) {
               this.array.push(this.fieldCS.toFormGroup(this.formFields));
               this.array.controls[index].setValue(value);
             }
          }
         });
      }
    }
  
    createKeyValue():FormGroup {
      return this.form.get(this.formArrayName)['controls'][0];
    }
  
    addKeyValue() :void {
      this.keyValueArr = this.keyValue.get('keyValueArr') as FormArray;
     this.keyValueArr.push(this.createKeyValue());
    }
   
    addItem(id) {
      this.array = this.keyValue.get(id) as FormArray;
      if (this.formFields) {
        this.array.push(this.fieldCS.toFormGroup(this.formFields));
      }
    }
  
    deleteItem(id,index){
      this.array = this.keyValue.get(id) as FormArray;
      let keyRemoved = this.array.controls[index]['controls']['key']['metaData'].includedKey[0];
      if(keyRemoved){
        this.array.controls.forEach( (el,indexKey) => {
          if(indexKey !== index) {
            let arr = el['controls'].key.metaData.excludedKey;
             arr.splice(arr.indexOf(keyRemoved),1);
          }
        });
      }
      this.array.removeAt(index);
    }
  
    addSection() {
      const id = uuid.v4();
      this.section += 1;
      this.keyValue.addControl(id,this.fb.array([this.createKeyValue()]));
      this.formArr.push({'id': id, 'data': this.keyValue.get(id)['controls'],'section':this.section});
      this.array = this.keyValue.get(id) as FormArray;
      this.array.removeAt(0);
      if (this.formFields) {
        this.array.push(this.fieldCS.toFormGroup(this.formFields));
      }
    }
  
    removeSection(id) {
      this.keyValue.removeControl(id);
      this.formArr =  this.formArr.filter((item) => item.id !== id); 
    }
  
    geKey($event){
      const value = $event[0];
      const keyForm = $event[1];
      if(keyForm.key){
        if(keyForm.key.newKey && keyForm.key.oldKey) {
          if(keyForm.key.newKey !== keyForm.key.oldKey){
            keyForm.controls['values'].setValue([]);
          }
        }
        if(value.id !== keyForm.key.newKey ) {
          keyForm.key = {'newKey':value.id, 'oldKey': keyForm.key.newKey};
        }
      } else {
        keyForm.key = {'newKey':value.id, 'oldKey': value.id};
      }  
    }
    
}
