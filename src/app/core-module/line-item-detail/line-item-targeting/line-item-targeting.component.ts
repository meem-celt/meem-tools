import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormControl } from '@angular/forms';

@Component({
  selector: 'app-line-item-targeting',
  templateUrl: './line-item-targeting.component.html',
  styleUrls: ['./line-item-targeting.component.scss']
})
export class LineItemTargetingComponent implements OnInit {
  activePresetType: JSON;
  formData: any;
  form: FormGroup;
  formFields: any[];
  isFormArray: boolean;
  formArrayName: string;
  arrayGroup: FormGroup;

  constructor(private service: ApiService,
    private fieldCS: FieldControlService
  ) {

  }

  ngOnInit() {
    this.getActivePreset();
    this.form = this.fieldCS.toFormGroup([]);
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
        this.loadForm(                                                                                                      )
      }
    });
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
          this.form = this.fieldCS.toArrayController(this.formArrayName, this.form, this.arrayGroup);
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
      this.loadForm()
    }
  }

}
