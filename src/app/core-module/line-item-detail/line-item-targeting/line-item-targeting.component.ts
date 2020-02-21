import { Component, SimpleChanges, OnChanges, AfterViewInit, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-line-item-targeting',
  templateUrl: './line-item-targeting.component.html',
  styleUrls: ['./line-item-targeting.component.scss']
})
export class LineItemTargetingComponent implements OnChanges, AfterViewInit {
  activePresetType: any;
  formConfigurations: any;
  form: FormGroup;
  formFields: any[];
  isFormArray: boolean;
  formArrayName: string;
  arrayGroup: FormGroup;
  activeTabName: string;
  formLoaded = false;
  // arrayGroup: [];
  formValues: {}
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
      this.formValues = new Object();
    }
  }


  ngAfterViewInit(){
  }



  getActivePreset() {
    this.service.getLineItemActivePresetType().subscribe(result => {
      this.activePresetType = result;
      for (let index = 0; index < result.length; index++) {
        const ele = result[index];
      }
      this.getFormValues();
      this.onTabSelect(this.activePresetType[0].form__name);
    });
  }

  getFormConfiguration(form_name) {
    this.service.getFormGroupConfiguration(form_name).subscribe(result => {

      if (result && result.results) {
        this.formConfigurations = result.results;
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

  addIncludedPresetToFormValues(included: any) {
    for (let index = 0; index < included.length; index++) {
      const preset = included[index];
      if (preset.type.code) {
        const preset_code = preset.type.code;
        if ((preset_code in Object.keys(this.formValues)) && ("included" in this.formValues[preset_code])) {
          this.formValues[preset_code]["included"].push({ "id": preset.id, "name": preset.name })
        }
        else if (preset_code in Object.keys(this.formValues)) {
          this.formValues[preset_code] = { "included": [] };
          this.formValues[preset_code]["included"].push({ "id": preset.id, "name": preset.name })
        }
        else if (!(preset_code in Object.keys(this.formValues))) {
          this.formValues[preset_code] = new Object()
          this.formValues[preset_code] = { "included": [] };
          this.formValues[preset_code]["included"].push({ "id": preset.id, "name": preset.name })
        }
      }
    }
  }


  addExcludedPresetToFormValues(excluded: any) {
    for (let index = 0; index < excluded.length; index++) {
      const preset = excluded[index];
      if (preset.type.code) {
        const preset_code = preset.type.code;
        if (Object.keys(this.formValues).includes(preset_code) && ("excluded" in this.formValues[preset_code])) {
          this.formValues[preset_code]["excluded"].push({ "id": preset.id, "name": preset.name })
        }
        else if (Object.keys(this.formValues).includes(preset_code)) {
          this.formValues[preset_code] = { "excluded": [] };
          this.formValues[preset_code]["excluded"].push({ "id": preset.id, "name": preset.name })
        }
        else if (!(Object.keys(this.formValues).includes(preset_code))) {
          this.formValues[preset_code] = new Object()
          this.formValues[preset_code] = { "excluded": [] };
          this.formValues[preset_code]["excluded"].push({ "id": preset.id, "name": preset.name })
        }
      }
    }
  }


  getFormValues() {
    if (this.lineItemDetails) {
      if ("lineItemFrequencyCaps" in this.lineItemDetails) {
        this.formValues["frequencytable"] = this.lineItemDetails.lineItemFrequencyCaps;
      }
      if ("includedTargetingPresets" in this.lineItemDetails) {
        var included = this.lineItemDetails.includedTargetingPresets;
        this.addIncludedPresetToFormValues(included);
      }
      if ("excludedTargetingPresets" in this.lineItemDetails) {
        var excluded = this.lineItemDetails.excludedTargetingPresets;
        this.addExcludedPresetToFormValues(excluded);
      }
    }
  }



  processFrequencyData(fields) {
    if (this.formValues != {}) {
      this.getFormValues();
    }
    let processedFields = [];
    let values = this.formValues[this.formArrayName];
    if (this.formArrayName == "frequencytable" && values) {
      for (let i = 0; i < Object.keys(values).length; i++) {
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

  processIncludedDataForDropdown(fields, preset_code: string) {
    let values = this.formValues[preset_code];
    let included = values.included;
    let excluded = values.excluded;
    // if (values && values.included) {
    //   for (let index = 0; index < values.included.length; index++) {
    //     const val = values.included[index];
    //     included.push(val.id)
    //   }
    // }
    // if (values && values.excluded) {
    //   for (let index = 0; index < values.excluded.length; index++) {
    //     const val = values.excluded[index];
    //     excluded.push(val.id)
    //   }
    // }
    for (let index = 0; index < fields.length; index++) {
      const field = fields[index];
      if (field.key.includes("include") && included) {
        field.value = included.toString();
      }
      else if (field.key.includes("exclude") && excluded) {
        field.value = excluded.toString();
      }
    }

    return fields;
  }

loadForm() {
  if (this.formConfigurations) {
    for (let index = 0; index < this.formConfigurations.length; index++) {
      const config = this.formConfigurations[index];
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
      else if(config) {
        this.isFormArray = false;
        this.processIncludedDataForDropdown(config.fields, "geo")
        this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
        this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        console.log(this.form)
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
