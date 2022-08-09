import { Component, Input, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-key-value-input-fields',
  templateUrl: './key-value-input-fields.component.html',
  styleUrls: ['./key-value-input-fields.component.scss']
})
export class KeyValueInputFieldsComponent{
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Output() valueChanges = new EventEmitter();
  @Output() keyChanges = new EventEmitter();

  constructor() { }

  get isValid() {
    return this.form.controls[this.fields.key].valid;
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
        if(value) {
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
        }
      });
    }
    this.keyChanges.emit($event);
  }
}
