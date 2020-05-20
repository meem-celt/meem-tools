import { Component, Input, AfterViewInit, SimpleChanges, ɵConsole, OnInit } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';
@Component({
  selector: 'app-form-array',
  templateUrl: './form-array.component.html',
  styleUrls: ['./form-array.component.scss']
})
export class FormArrayComponent implements OnInit {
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



  constructor(private fieldCS: FieldControlService, private fb: FormBuilder) {

  }

  ngOnInit() {
    this.keyValue = this.fb.group({
     keyValueArr: this.fb.array([this.form.get(this.formArrayName)['controls'][0]])
    });
    this.formArr.push({'id':'keyValueArr', 'data': this.keyValue.get('keyValueArr')['controls'],'section':this.section});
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

  geKey(event){
    //this.form.controls[this.fields.key].setValue(val);
    if(event[2].key){
      if(event[0].id !== event[2].key.newKey ) {
        event[2].controls['values'].setValue([]);
        event[2].key = {'newKey':event[0].id, 'oldKey': event[2].key.newKey};
      }
    } else {
      event[2].key = {'newKey':event[0].id, 'oldKey': event[0].id};
    }  
  }
  
  
}
