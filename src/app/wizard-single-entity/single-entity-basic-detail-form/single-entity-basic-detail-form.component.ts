import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'single-entity-basic-detail-form',
  templateUrl: './single-entity-basic-detail-form.component.html',
  styleUrls: ['./single-entity-basic-detail-form.component.scss']
})
export class SingleEntityBasicDetailFormComponent {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isFormValid = new EventEmitter<boolean>();
  @Output() public outputFormListener = new EventEmitter<boolean>();

  @Input() id: number;
  @Input() formName: string;
  @Input() submit: number;
  @Input() tabID: number;
  @Input() sessionStorageUpdate: boolean;
  form: FormGroup;
  externalData: any;
  formSubscription: any;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.submit && changes.submit.currentValue > 0) {
      this.submit = changes.submit.currentValue;
    }
    if (changes.sessionStorageUpdate && changes.sessionStorageUpdate.currentValue) {
      this.loadForm();
    }
  }


  loadForm() {
    this.externalData = JSON.parse(sessionStorage.getItem("wizard"));
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (!data) {
      data = {};
    }
    Object.assign(data, event);
    sessionStorage.setItem("wizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }

  saveProcessedData(event) {
    let data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    let changedFieldsArr = JSON.parse(sessionStorage.getItem("fieldsProcessed"));
    if (!data) {
      data = {};
    }
    if (!changedFieldsArr) {
      changedFieldsArr = [];
    }
    changedFieldsArr = changedFieldsArr.concat(Object.keys(event));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
    sessionStorage.setItem("fieldsProcessed", JSON.stringify(changedFieldsArr));
  }
  
  removeKeysFromStorage(event) {
    let wizardProcessedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    // let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if(event && Array.isArray(event)) {
      event.forEach(key => {
        if(wizardProcessedData.hasOwnProperty(key)) {
          delete wizardProcessedData[key];
          sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessedData));
        }
      });
    }
  }
}
