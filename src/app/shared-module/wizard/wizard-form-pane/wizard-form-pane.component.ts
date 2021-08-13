import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-wizard-form-pane',
  templateUrl: './wizard-form-pane.component.html',
  styleUrls: ['./wizard-form-pane.component.scss']
})
export class WizardFormPaneComponent {

  form: any;
  fields: any;
  formValid: boolean = false;
  nextClicked: boolean = false;
  isUpdate: boolean = false;

  @Input() public name;
  @Input() public id;
  @Input() public index;
  @Input() public first: boolean;
  @Input() public last: boolean;
  @Input() public controlType: string;
  @Input() public displayData;
  @Output() public tabChanged = new EventEmitter<String>();
  preset = 'LineItemTargetingPreset';
  page: string;
  isReset = false;
  isAction = true;

  constructor(private dataShare: DataShareService) {
    this.page = DatatableConfig.LINE_ITEM_DETAIL;
  }

  ngOnChanges(changes) {
    if (changes && changes.index && changes.index.currentValue !== changes.index.previousValue) {
      this.index = changes.index.currentValue;
    }
    if (changes && changes.displayData && changes.displayData.currentValue['customDisplayData'] === true) {
      this.isUpdate = true;
    } else {
      this.isUpdate = false;
    }
  }

  setValidation(status) {
    this.formValid = status;
  }

  getForm(form) {
    this.form = form;
  }

  getFormFields(fields) {
    this.fields = fields;
  }

  handleTabChanged(dir) {
    if (this.formValid) {
      if (dir === 'r') {
        this.nextClicked = true;
      } else {
        this.nextClicked = false;
      }
      this.tabChanged.emit(dir);
    } else {
      this.checkForValidation();
    }
  }

  checkForValidation() {
    let isValid = true;
    this.fields.some(res => {
      if (res.required) {
        if (Array.isArray(this.form.getRawValue()[res.key])) {
          if (this.form.getRawValue()[res.key].length <= 0) {
            isValid = false;
            this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
          }
        } else {
          if (this.form.getRawValue()[res.key]) {
            if (this.form.controls[res.key].errors && Object.keys(this.form.controls[res.key].errors).length > 0) {
              isValid = false;
              this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
            }
          } else {
            isValid = false;
            this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
          }
        }
      } else {
        if (this.form.controls[res.key].errors && Object.keys(this.form.controls[res.key].errors).length > 0) {
          isValid = false;
          this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
        }
      }
    });

    return isValid;
  }
}