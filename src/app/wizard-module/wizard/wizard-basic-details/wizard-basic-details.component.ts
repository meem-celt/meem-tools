import { Component, OnInit, OnChanges, Input, EventEmitter, Output, SimpleChanges } from '@angular/core';
import { UtilsService } from 'src/app/_services/utils.service';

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

  constructor(private utilService: UtilsService) { }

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

  submitForm(event: any) {
    if (event) {
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizard")), event);
      sessionStorage.setItem("wizard", JSON.stringify(data));
    }
  }

  saveProcessedData(event: any) {
    if (event) {
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizardProcessed")), event);
      sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
    }
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }
}
