import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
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
    localStorage.setItem('currentFormFields', JSON.stringify(fields));
  }

  handleTabChanged(dir) {
    let valid = this.checkForValidation();
    if (this.formValid && valid) {
      if (dir === 'r') {
        this.nextClicked = true;
      } else {
        this.nextClicked = false;
      }
      this.tabChanged.emit(dir);
    }
  }

  checkForValidation() {
    let isValid = true;
    let fieldsWithError = [];
    this.fields.some(res => {
      if (res.required) {
        if (Array.isArray(this.form.getRawValue()[res.key])) {
          if (this.form.getRawValue()[res.key].length <= 0) {
            isValid = false;
            if (this.form.controls[res.key].disabled) {
              this.form.controls[res.key].enable();
              let element = document.getElementById(res.key);
              element.setAttribute('readonly', 'true');
              this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
              // this.form.controls[res.key].disable();
              fieldsWithError.push(res);
            } else {
              this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
              fieldsWithError.push(res);
            }
          }
        } else {
          if (this.form.getRawValue()[res.key]) {
            if (this.form.controls[res.key].errors && Object.keys(this.form.controls[res.key].errors).length > 0) {
              isValid = false;
              if (this.form.controls[res.key].disabled) {
                this.form.controls[res.key].enable();
                //this.form.controls[res.key].readonly = true;
                let element = document.getElementById(res.key);
                element.setAttribute('readonly', 'true');
                this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
                // this.form.controls[res.key].disable();
                fieldsWithError.push(res);
              } else {
                this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
                fieldsWithError.push(res);
              }
            }
          } else {
            isValid = false;
            if (this.form.controls[res.key].disabled) {
              this.form.controls[res.key].enable();
              let element = document.getElementById(res.key);
              element.setAttribute('readonly', 'true');
              this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
              // this.form.controls[res.key].disable();
              fieldsWithError.push(res);
            } else {
              this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
              fieldsWithError.push(res);
            }
          }
        }
      } else {
        if (this.form.controls[res.key].errors && Object.keys(this.form.controls[res.key].errors).length > 0) {
          isValid = false;
          if (this.form.controls[res.key].disabled) {
            this.form.controls[res.key].enable();
            let element = document.getElementById(res.key);
            element.setAttribute('readonly', 'true');
            this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
           // this.form.controls[res.key].disable();
            fieldsWithError.push(res);
          } else {
            this.form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
            fieldsWithError.push(res);
          }
        }
      }
    });
    this.scroll(fieldsWithError);
    return isValid;
  }

  // Scroll to the First Field with Error
  scroll(fieldsWithError) {
    if (fieldsWithError.length > 0) {
      const firstFieldWithError = [...fieldsWithError].shift();
      let el = document.getElementById(firstFieldWithError.key + 'label');
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }
}