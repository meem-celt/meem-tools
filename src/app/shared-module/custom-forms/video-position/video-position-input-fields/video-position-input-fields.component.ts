import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-video-position-input-fields',
  templateUrl: './video-position-input-fields.component.html',
  styleUrls: ['./video-position-input-fields.component.scss']
})
export class VideoPositionInputFieldsComponent {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Output() valueChanges = new EventEmitter();

  constructor() {
  }

  get isValid() {
    return this.form.controls[this.fields.key].valid;
  }

  getExcludingParams($event) {
    this.valueChanges.emit($event);
  }
}
