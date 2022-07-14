import { Component, OnInit, OnChanges, Input, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { format } from 'date-fns';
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
  formConfiguration: any;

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

  outputFormGroup(event) {
    this.outputFormListener.emit(event)
    if(this.formConfiguration?.[0]?.meta?.enableFlipkartLogics) {
      let form = event;
      ['brand', 'category'].forEach(control => {
        form.get(control).valueChanges.subscribe(res => {
          setTimeout(() => { //control becomes dirty after some time on value change, so added a settimeout
            if(form.get(control).dirty) {
              this.setLineItemName(form);
            }
          },);
        })
      })
    }
  }

  setLineItemName(form) {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    let lineItemName = (form.get('category')?.value?.short_form? form.get('category').value.short_form + '_' :  '') 
                          + (form.get('brand')?.value?.name?  form.get('brand').value.name + '_' : '')
                          + (data?.startDate? format(new Date(data.startDate), 'MMMd') + '_' : '')
                          + (data?.endDate? format(new Date(data.endDate), 'MMMd') : '')

    lineItemName = lineItemName.endsWith('_')? lineItemName.slice(0, -1): lineItemName;
    form.get('name').setValue(lineItemName);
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
}
