import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'wizard-basic-detail-form',
  templateUrl: './basic-detail-form.component.html',
  styleUrls: ['./basic-detail-form.component.scss']
})
export class BasicDetailFormComponent implements OnInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();

  @Input() id: number;
  @Input() formName: string;
  @Input() submit: number;
  form: FormGroup;
  externalData: any;

  constructor() { }

  ngOnInit() {
    this.loadForm();
  }

  loadForm() {
    let data = JSON.parse(localStorage.getItem("wizard"));
    if (data && data.hasOwnProperty("steps") && data["steps"].includes(this.formName)) {
      this.externalData = data[this.formName];
    }
  }

  submitForm(event) {
    let data = JSON.parse(localStorage.getItem("wizard"));
    if (data && data.hasOwnProperty("steps") && data["steps"].includes(this.formName)) {
      data[this.formName] = event;
    } else if (data && data.hasOwnProperty("steps")) {
      data['steps'].push(this.formName);
      Object.assign(data, {[this.formName]: event})
    } else {
      data = {
        'steps': [this.formName],
        [this.formName]: event
      }
    }
    localStorage.setItem("wizard", JSON.stringify(data));
    this.valueUpdated.emit(true);
  }
}
