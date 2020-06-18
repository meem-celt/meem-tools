import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';


@Component({
  selector: 'app-input-fields',
  templateUrl: './input-fields.component.html',
  styleUrls: ['./input-fields.component.scss']
})
export class InputFieldsComponent {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Output() valueChanges = new EventEmitter();
  @Output() keyChanges = new EventEmitter();
  @Output() dayChanges = new EventEmitter();
  @Output() timeChanges = new EventEmitter();
  @Output() dayRemovedInfo = new EventEmitter();
  constructor() {
  }

  get isValid() {
    return this.form.controls[this.fields.key].valid;
  }

  getExcludingParams($event) {
    this.valueChanges.emit($event);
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

  geKey($event) {
    const formLength = (Object.keys(this.form.parent.controls)).length;
    const value = $event[0];
    const keyForm = $event[1];
    if (formLength > 0) {
      Object.keys(this.form.parent.controls).forEach(index => {
        const id = this.form.parent.controls[index].controls['key'].id;
        const metaData = this.form.parent.controls[index].controls['key'].metaData;
        if (metaData && id) {
          if (keyForm.controls['key'].id !== id) {
            const excludedKey = this.form.parent.controls[index].controls['key'].metaData.includedKey[0];
            if (excludedKey !== undefined) {
              if (!keyForm.controls['key'].metaData.excludedKey.includes(excludedKey)) {
                keyForm.controls['key'].metaData.excludedKey.push(excludedKey);
              }
              if (value) {
                if (keyForm.controls['key'].metaData.includedKey[0]) {
                  if (!metaData.excludedKey.includes(keyForm.controls['key'].metaData.includedKey[0])) {
                    metaData.excludedKey.push(keyForm.controls['key'].metaData.includedKey[0]);
                  }
                }
              }
            }
          }
        }
        let key = value.id;
        if (key && metaData) {
          if (keyForm.controls['key'].id !== id) {
            if (keyForm.key && keyForm.key.oldKey) {
              let oldKey = keyForm.key.oldKey;
              if (oldKey) {
                let indexKey = metaData.excludedKey.indexOf(oldKey);
                if (indexKey > -1) { metaData.excludedKey.splice(indexKey, 1); }
              }
            }
            if (!metaData.excludedKey.includes(key)) { metaData.excludedKey.push(key) };
          } else {
            if (metaData) {
              keyForm.controls['key'].metaData.includedKey[0] = key;
            }
          }
        }
      });
    }
    this.keyChanges.emit($event);
  }

  getTimeZoneValue($event) {

  }
}
