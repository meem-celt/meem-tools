import { Component, Input, OnInit, Output, EventEmitter, SimpleChanges } from '@angular/core';
@Component({
  selector: 'wizard-targeting',
  templateUrl: './targeting.component.html',
  styleUrls: ['./targeting.component.scss']
})
export class TargetingComponent implements OnInit {
  @Input() targetingData = {};
  @Input() targetingType: string = 'goal';
  @Input() submit;
  @Input() tabMeta: any;
  preset: string;
  @Output() public valueUpdated = new EventEmitter<boolean>();
  server: string;
  data: any;
  isTargeting = false;
  constructor() { }
  ngOnInit(): void {
    this.data = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.data && this.data.hasOwnProperty('server')) {
      if(this.data['server']['name'] === 'Fixed') {
         this.isTargeting = false;
         this.valueUpdated.emit(true);
      } else {
        this.isTargeting = true;
        this.server = this.data['server']['name'];
     }
    }
  }
  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.submit && changes.submit.currentValue !== undefined) {
      if(!this.isTargeting) {
        this.valueUpdated.emit(true);
      }
    }
    if (changes && changes.tabMeta && changes.tabMeta.currentValue) {
      this.tabMeta = changes.tabMeta.currentValue;
      if (this.tabMeta.hasOwnProperty('targetingType') && this.tabMeta['targetingType']) {
        this.targetingType = undefined;
        this.preset = this.tabMeta['targetingType'];
      }
    }
  }
  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    Object.assign(data, event);
    sessionStorage.setItem("wizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    },500);
  }
  saveProcessedData(event) {
    let data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
  }
  get targetingJSON() {
    if (this.data && this.data.hasOwnProperty('targetingJSON')) {
      return this.data['targetingJSON'];
    }
    return undefined;
  }
}