import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'wizard-targeting',
  templateUrl: './targeting.component.html',
  styleUrls: ['./targeting.component.scss']
})
export class TargetingComponent implements OnInit {

  @Input() targetingData = {};
  @Input() targetingType: string;
  @Input() submit;

  @Output() public valueUpdated = new EventEmitter<boolean>();

  server: string;
  data: any;

  constructor() { }

  ngOnInit(): void {
    this.data = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.data && this.data.hasOwnProperty('server')) {
      this.server = this.data['server']['name'];
    }
  }

  ngOnChanges(changes) {
    if (changes.submit && changes.submit.currentValue) {
      this.submit = changes.submit;
    }
    console.log(changes.targetingData)
  }

  submitForm(event) {
    console.log(event, 'here');
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    Object.assign(data, event);
    sessionStorage.setItem("wizard", JSON.stringify(data));
    this.valueUpdated.emit(true);
  }

  saveProcessedData(event) {
    console.log(event, 'abcd');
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
