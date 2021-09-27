import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';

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

  constructor(private dataShare: DataShareService, private fieldCS: FieldControlService) {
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
    // if (this.formValid) {
    if (dir === 'r') {
      if (valid) {
        this.nextClicked = true;
        this.tabChanged.emit(dir);
      }
    } else {
      this.nextClicked = false;
      this.tabChanged.emit(dir);
    }

    // }
  }

  checkForValidation() {
    let isValid = true;
    isValid = this.fieldCS.checkForValidation(this.form, this.fields, []);
    return isValid;
  }
}