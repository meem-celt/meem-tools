import { Component, Input, OnInit, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { Utility } from '../../_helper/utils';
@Component({
  selector: 'wizard-targeting',
  templateUrl: './targeting.component.html',
  styleUrls: ['./targeting.component.scss']
})
export class TargetingComponent implements OnInit {
  @Input() targetingData = {};
  @Input() targetingType: string = 'goal';
  @Input() submit;
  @Input() tabMeta;

  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public currentForm = new EventEmitter<any>();
  @Output() public currentFormFields = new EventEmitter<any>();
  server: string;
  data: any;
  isTargeting = false;
  dataPickUpKey: string;
  preset: string;

  constructor() { }

  ngOnInit(): void {
    this.data = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.data && this.data.hasOwnProperty('server')) {
      if (this.data['server']['name'] === 'Fixed') {
        this.isTargeting = false;
        this.valueUpdated.emit(true);
      } else {
        this.isTargeting = true;
        this.server = this.data['server']['name'];
      }
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.submit && changes.submit.currentValue !== undefined) {
      if (!this.isTargeting) {
        this.valueUpdated.emit(true);
        //this.currentForm.emit(this.form);
        // this.currentFormFields.emit(this.fields);
      }
    }
    if (changes && changes.tabMeta && changes.tabMeta.currentValue) {
      this.tabMeta = changes.tabMeta.currentValue;
      if (this.tabMeta.hasOwnProperty('targetingType') && this.tabMeta['targetingType']) {
        this.targetingType = undefined;
        this.preset = this.tabMeta['targetingType'];
        //this.currentForm.emit(this.form);
        //this.currentFormFields.emit(this.fields);
      }
      if (this.tabMeta.hasOwnProperty('dataPickUpKey') && this.tabMeta['dataPickUpKey']) {
        this.dataPickUpKey = this.tabMeta['dataPickUpKey'];
        //this.currentForm.emit(this.form);
       // this.currentFormFields.emit(this.fields);
      }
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

  get targetingJSON() {
    if (this.dataPickUpKey && Utility.resolve(this.dataPickUpKey, this.data)) {
      return Utility.resolve(this.dataPickUpKey, this.data);
    } else if (this.data && this.data.hasOwnProperty('targetingJSON')) {
      return this.data['targetingJSON'];
    }
    return undefined;
  }
}