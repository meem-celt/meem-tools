import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-day-part-input-fields',
  templateUrl: './day-part-input-fields.component.html',
  styleUrls: ['./day-part-input-fields.component.scss']
})
export class DayPartInputFieldsComponent {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Output() dayChanges = new EventEmitter();
  @Output() timeChanges = new EventEmitter();
  @Output() dayRemovedInfo = new EventEmitter();
  constructor() { }

  get isValid() {
    return this.form.controls[this.fields.key].valid;
  }

  getdaySelected(dayValue) {
    let value = [dayValue, this.form];
    this.dayChanges.emit(value);
  }

  getTimeInfo($event) {
    let value = [$event[0], $event[1], this.form];
    this.timeChanges.emit(value);
  }

  getRemovedDay($event) {
    let value = [$event, this.form];
    this.dayRemovedInfo.emit(value);
  }
}
