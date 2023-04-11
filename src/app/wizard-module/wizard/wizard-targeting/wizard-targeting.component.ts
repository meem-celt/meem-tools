import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'wizard-targeting',
  templateUrl: './wizard-targeting.component.html'
})
export class WizardTargetingComponent implements OnInit, OnChanges {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Input() tabMeta: any;
  @Input() submit: number;
  @Input() submitWithoutErrorField: number;
  @Input() id: string;
  @Input() isDuplicateData: boolean;
  @Input() loaderPosition: number;
  @Input() targetingType = 'goal';
  @Input() noTargetingServers : Array<string>;
  targetingJSON: any;
  data: any;
  preset: string;
  server: string;
  isTargeting = true;

  ngOnInit(): void {
    this.data = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.tabMeta?.dataPickUpKey && Utility.resolve(this.tabMeta.dataPickUpKey, this.data)) {
      this.targetingJSON =  Utility.resolve(this.tabMeta.dataPickUpKey, this.data);
    } else if (this.data && this.data.hasOwnProperty('targetingJSON')) {
      this.targetingJSON = this.data['targetingJSON'];
    }
    if (this.tabMeta?.preset) {
      this.preset = this.tabMeta.preset;
    } 
    if (this.tabMeta?.targetingType) {
      this.targetingType = undefined;
      this.preset = this.tabMeta.targetingType;
    }
    if (this.data?.server) {
      if (this.noTargetingServers.findIndex((server: string) => server == this.data?.server.name) > -1) {
        this.isTargeting = false;
        this.valueUpdated.emit(true);
        this.isFormValid.emit(true);
      } else {
        this.server = this.data['server']['name'];
      }
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (((changes.submitWithoutErrorField && !changes.submitWithoutErrorField.firstChange) 
      || (changes.submit && !changes.submit.firstChange)) && !this.isTargeting) {
      setTimeout(() => {
        this.valueUpdated.emit(true);
      }, 500);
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
