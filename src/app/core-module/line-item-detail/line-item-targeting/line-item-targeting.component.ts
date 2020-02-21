import { Component, SimpleChanges, OnChanges, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-line-item-targeting',
  templateUrl: './line-item-targeting.component.html',
  styleUrls: ['./line-item-targeting.component.scss']
})
export class LineItemTargetingComponent implements OnChanges {
  activePresetType: JSON;
  formData: any;
  form: FormGroup;
  formFields: any[];
  isFormArray: boolean;
  formArrayName: string;
  arrayGroup: FormGroup;
  activeTabName: string;
  formLoaded = false;
  @Input() lineItemDetails: any;
  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private fb: FormBuilder
  ) {
  }


  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItemDetails && changes.lineItemDetails !== undefined && changes.lineItemDetails.firstChange && !this.formLoaded) {
      this.getActivePreset();
      this.form = this.fieldCS.toFormGroup([]);
      this.formLoaded = true;
    }
  }

  getActivePreset() {
    this.service.getLineItemActivePresetType().subscribe(result => {
      this.activePresetType = result;
      for (let index = 0; index < result.length; index++) {
        const ele = result[index];
      }
      this.onTabSelect(this.activePresetType[0].form__name);
    });
  }

  getFormConfiguration(form_name) {
    this.service.getFormGroupConfiguration(form_name).subscribe(result => {

      if (result && result.results) {
        this.formData = result.results;
        this.loadForm()
      }
    });
  }

  appendForm(formFields: any, form: FormGroup, formArrayName: string) {
    var addForm = false;
    if (formArrayName && (formArrayName != "") && form) {
      if (form.get(formArrayName)) {
        addForm = true;
      }
    }
    if (form && formFields && (formArrayName == "")) {
      for (let index = 0; index < formFields.length; index++) {
        const element = formFields[index];
        if (form.get(element.key)) {
          addForm = true;
        }
        else {
          addForm = false;
          break;
        }
      }
    }
    return addForm;
  }

  isTabActive(formName) {
    return formName.includes(this.activeTabName);
  }

  getFrequencyCap(formArrayName: string) {
    let data: [];
    if (this.lineItemDetails) {
      for (let index = 0; index < this.lineItemDetails.length; index++) {
        const ele = this.lineItemDetails[index];
        if (ele.key == formArrayName) {
          data = ele.included;
        }
      }
    }
    return data;
  }



  processFrequencyData(fields) {

    let processedFields = [];
    if (this.formArrayName == "frequencytable") {
      let values = this.getFrequencyCap(this.formArrayName);
      for (let i = 0; i < values.length; i++) {
        const val = values[i];
        const tempArr = [];
        for (let j = 0; j < fields.length; j++) {
          const field = fields[j];
          if (field.key in val) {
            let a = Object.assign({}, field);
            a.value = val[field.key];
            tempArr.push(a);
          }
        }
        processedFields.push(tempArr);
      }
    }
    return processedFields;

  }

  loadForm() {
    if (this.formData) {
      for (let index = 0; index < this.formData.length; index++) {
        const config = this.formData[index];
        if (config && config.isArray) {
          this.isFormArray = true;
          this.formArrayName = config.array_name;
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          if (this.formFields) {
            this.arrayGroup = this.fieldCS.toFormGroup(config.fields);
          }
          this.form.addControl(this.formArrayName, this.fb.array([]));
          const processedFields = this.processFrequencyData(config.fields);
          processedFields.forEach(element => {
            (<FormArray>this.form.controls[this.formArrayName]).push(this.fieldCS.toFormGroup(element));

          });
        }
        else {
          this.isFormArray = false;
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        }
      };
    }
  }


  onTabSelect(form_name) {
    if (form_name) {
      this.formFields = null;
      this.getFormConfiguration(form_name);
      this.activeTabName = form_name;
      this.loadForm();
    }
  }

  onSubmit() {
  }


}
