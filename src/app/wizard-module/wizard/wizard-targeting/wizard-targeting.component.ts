import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'wizard-targeting',
  templateUrl: './wizard-targeting.component.html'
})
export class WizardTargetingComponent implements OnInit {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() targetingLoad = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Input() tabMeta: any;
  @Input() submit: number;
  @Input() id: string;
  @Input() isDuplicateData: boolean;
  @Input() loaderPosition: number;
  targetingJSON: any;
  data: any;

  ngOnInit(): void {
    this.data = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.tabMeta?.dataPickUpKey && Utility.resolve(this.tabMeta.dataPickUpKey, this.data)) {
      this.targetingJSON =  Utility.resolve(this.tabMeta.dataPickUpKey, this.data);
    } else if (this.data && this.data.hasOwnProperty('targetingJSON')) {
      this.targetingJSON = this.data['targetingJSON'];
    }
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    Object.assign(data, event);
    sessionStorage.setItem("wizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 500);
  }

  saveProcessedData(event) {
    let data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
  }
}
