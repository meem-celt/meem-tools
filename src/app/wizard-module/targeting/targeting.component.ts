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

  constructor() { }

  ngOnInit(): void {
    this.server = JSON.parse(sessionStorage.getItem('wizard'))['server']['name'];
  }

  ngOnChanges(changes) {
    if (changes.submit && changes.submit.currentValue) {
      this.submit = changes.submit;
    }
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

}
