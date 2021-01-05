import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-targeting',
  templateUrl: './targeting.component.html',
  styleUrls: ['./targeting.component.scss']
})
export class TargetingComponent {
  @Input() lineItemDetails: any;
  @Output() public lineItemDetailsChange = new EventEmitter<boolean>();
  isReset = false;
  isUpdate = false;
  isAction = true;
  constructor() { }

  displayDataChangeDetech(event) {
    this.lineItemDetailsChange.emit(event);
  }

  formAction(action) {
    if (action === 'reset') {
      this.isReset = true;
      this.isAction = true;
    } else {
      this.isUpdate = true;
    }
  }

  onFormLoad(event) {
    if (event) {
      this.isReset = false;
      this.isUpdate = false;
      this.isAction = false;
    }
  }
}
