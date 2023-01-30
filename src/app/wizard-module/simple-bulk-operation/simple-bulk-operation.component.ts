import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'wizard-simple-bulk-operation',
  templateUrl: './simple-bulk-operation.component.html',
  styleUrls: ['./simple-bulk-operation.component.scss']
})
export class SimpleBulkOperationComponent {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Output() outputFormListener = new EventEmitter<boolean>();
  @Input() id: number;
  @Input() submit: number;
  @Input() submitWithoutErrorField: number;
  @Input() sessionStorageUpdate: number;
  @Input() loaderPosition: number;
  @Input() summary: boolean;
  @Input() reset: number;
  @Input() tabConfig: any;
  formName: string = 'bulkLineItemForMediaPlan';
  externalData: any;
  formConfiguration: any;

  constructor() {

  }


  outputFormGroup(event) {
    this.outputFormListener.emit(event);
  }


  submitForm(event: any) {
    if (event) {
    }
  }


  saveProcessedData(event: any) {
    if (event) {
    }
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }
}
