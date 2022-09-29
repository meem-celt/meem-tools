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
  @Input() submitWithoutErrorField: number;
  @Input() sessionStorageUpdate: number;
  @Input() loaderPosition: number;
  @Input() summary: boolean;
  @Input() reset: number;
  externalData: any;

  constructor() { }

  ngOnInit(): void {
    this.loadForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.submit && changes.submit.currentValue > 0) {
      this.submit = changes.submit.currentValue;
    }
    if (changes.sessionStorageUpdate?.currentValue || (changes.formName?.currentValue && !changes.formName.firstChange)) {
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
  }

  saveProcessedData(event) {
    if (event) {
      let data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
      if (!data) {
        data = {};
      }
      Object.assign(data, event);
      sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
    }
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }
}
