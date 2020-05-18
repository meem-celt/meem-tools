import { Component, Input, AfterViewInit, SimpleChanges } from '@angular/core';
import { FormGroup, FormControl, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';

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
  formArray : FormArray;

  formCount = 1;
  section = 1;
  formArr = [];

  constructor(private fieldCS: FieldControlService, private fb: FormBuilder, private service: ApiService) {

  }

  ngOnInit() {
    if(this.formArrayName === 'keyValueTargeting') {
      this.form = this.fb.group({
        skills: this.fb.array([
          this.addSkill()
        ])
      });
      console.log(this.form)
    }

  }

  ngAfterViewInit() {
    this.array = new FormArray([]);
    this.formArray = new FormArray([]);
    if (!this.form.get(this.formArrayName) && this.formArrayName) {
      this.form.addControl(this.formArrayName, this.array)
      this.formArray.push(this.form)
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

  deleteItem(index){
    this.array = this.form.get(this.formArrayName) as FormArray;
    this.array.removeAt(index)
  }

  addSkill() {
    let contriols = this.form.get(this.formArrayName)['controls'];
    return this.fb.group(contriols);
  }

  addSection() {
    console.log(this.form.get('skills')['controls']);
    (<FormArray>this.form.get('skills')).push(this.addSkill());
    // let section = this.section + 1;
   
    // let form1: FormGroup;
    // let arrayGroup1: FormGroup;
    // let formArrayName1: string;
    // let formFields1: any;
    // let array1: FormArray;
    // array1 = new FormArray([]);
    // form1 = this.fieldCS.toFormGroup([]);
    // let form = {'formName': form1};
    // this.formArr.push(form);

    // if (!form1.get(this.formArrayName) && this.formArrayName) {
    //    //this.form1.addControl(this.formArrayName, this.array1)
    //    form1.addControl(this.formArrayName, this.fb.array([]));
    //    this.service.getFormGroupConfiguration(this.formArrayName).subscribe(result => {
    //     if (result && result.results) {
    //       let x= result.results;
    //       let values =  [
    //         {
    //             "key": {
    //                 "id": 1,
    //                 "name": "AGE"
    //             },
    //             "values": [
    //                 {
    //                     "id": 1,
    //                     "name": "13-16"
    //                 }
    //             ],
    //             "operator": "IS"
    //         }
    //     ]
    //     let processedFields = [];
    //     for (let i = 0; i < Object.keys(values).length; i++) {
    //       const val = values[i];
    //       const tempArr = [];
    //       for (let j = 0; j < x[0].fields.length; j++) {
    //         const field = x[0].fields[j];
    //          if (field.key in val) {
    //           let a = Object.assign({}, field);
    //           a.value = val[field.key];
    //           tempArr.push(a);
    //          }
    //       }
    //     processedFields.push(tempArr);
    //   }
    //      // this.allFormConfigurations[this.formArrayName] = result.results;
    //      if(processedFields){
    //       processedFields.forEach(element => {
    //         (<FormArray>form1.controls[this.formArrayName]).push(this.fieldCS.toFormGroup(element));
    //        });

    //      }
    //      console.log(form1.get(this.formArrayName)['controls'])
    //     }

        
    //   });
    //   this.formArray.push(form1);
    //   console.log(this.formArray)
    //    //let processedFields = [[{"id":41,"controlType":"multiSelectDropDown","created_date":"2020-05-14T05:24:58.462603Z","modified_date":"2020-05-14T12:07:05.651598Z","is_deleted":false,"key":"values","showLabel":true,"label":"values","placeHolder":"Select Value","required":false,"url":null,"orderingNumber":3,"description":"","metaData":[{}]},{"id":40,"controlType":"multiSelectDropDown","created_date":"2020-05-14T05:22:45.274364Z","modified_date":"2020-05-14T12:13:45.370363Z","is_deleted":false,"key":"operator","showLabel":true,"label":"Relation","placeHolder":"RElation","required":false,"url":null,"orderingNumber":2,"description":"","metaData":[{}]},{"id":39,"controlType":"multiSelectDropDown","created_date":"2020-05-14T05:21:31.839009Z","modified_date":"2020-05-14T12:14:09.839346Z","is_deleted":false,"key":"key","showLabel":true,"label":"Key","placeHolder":"Select Key","required":false,"url":null,"orderingNumber":1,"description":"","metaData":[{}]}]]
       
    //   // this.addItem()
    // }
  }
}
