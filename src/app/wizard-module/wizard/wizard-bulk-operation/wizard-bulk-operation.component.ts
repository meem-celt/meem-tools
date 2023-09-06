import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'wizard-bulk-operation',
  templateUrl: './wizard-bulk-operation.component.html',
  styleUrls: ['./wizard-bulk-operation.component.scss']
})
export class WizardBulkOperationComponent {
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
  @Input() externalData: any;
  @Input() errorResponseAfterSubmit: any
}
