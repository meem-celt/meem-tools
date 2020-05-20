import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup }        from '@angular/forms';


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

  constructor() {
  }  

  get isValid() {
    return this.form.controls[this.fields.key].valid; 
  }

  getExcludingParams($event){
    this.valueChanges.emit($event);
  }

  geKey($event){
    Object.keys(this.form.parent.controls).forEach(index => {
      const id = this.form.parent.controls[index].controls['key'].id;
      const metaData = this.form.parent.controls[index].controls['key'].metaData;
      if($event[0]){
      const key = $event[0]['id'];
      if($event[2].controls['key'].id === id) {
         metaData.includedKey.push(key);
      } else {
        metaData.excludedKey.push(key);
      }
     } else {
      if($event[2].controls['key'].id  !== id) {
        const excludedKey = this.form.parent.controls[index].controls['key'].metaData.includedKey[0];
        if(excludedKey){
          $event[2].controls['key'].metaData.excludedKey.push(excludedKey);
        }
      }
     }    
    });
    this.keyChanges.emit($event);
  }
}
