import { Component, OnInit, OnChanges, Input, EventEmitter, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'wizard-basic-details',
  templateUrl: './wizard-basic-details.component.html'
})
export class WizardBasicDetailsComponent implements OnInit, OnChanges {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Output() outputFormListener = new EventEmitter<boolean>();
  @Input() duplicateData?: boolean;
  @Input() id: number;
  @Input() formName: string;
  @Input() submit: number;
  @Input() sessionStorageUpdate: boolean;
  @Input() loaderPosition: number;
  @Input() summary: boolean;
  externalData: any;

  constructor() { }

  ngOnInit(): void {
    this.loadForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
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
