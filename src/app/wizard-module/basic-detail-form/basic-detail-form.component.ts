import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'wizard-basic-detail-form',
  templateUrl: './basic-detail-form.component.html',
  styleUrls: ['./basic-detail-form.component.scss']
})
export class BasicDetailFormComponent implements OnChanges {
  @Output() public valueUpdated = new EventEmitter<boolean>();

  @Input() id: number;
  @Input() formName: string;
  @Input() submit: number;
  @Input() tabID: number;
  form: FormGroup;
  externalData: any;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.tabID && changes.tabID.currentValue >= 0) {
      this.loadForm();
    }
    if (changes.submit && changes.submit.currentValue > 0) {
      this.submit = changes.submit.currentValue;
    }
  }

  loadForm() {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data && data.hasOwnProperty("steps") && data["steps"].includes(this.tabID)) {
      this.externalData = data[this.tabID];
    }
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data && data.hasOwnProperty("steps") && data["steps"].includes(this.tabID)) {
      data[this.tabID] = event;
    } else if (data && data.hasOwnProperty("steps")) {
      data['steps'].push(this.tabID);
      Object.assign(data, {[this.tabID]: event})
    } else {
      data = {
        'steps': [this.tabID],
        [this.tabID]: event
      }
    }
    sessionStorage.setItem("wizard", JSON.stringify(data));
    this.valueUpdated.emit(true);
  }
} 
