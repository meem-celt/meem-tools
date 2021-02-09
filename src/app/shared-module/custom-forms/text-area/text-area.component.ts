import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-text-area',
  templateUrl: './text-area.component.html',
  styleUrls: ['./text-area.component.scss']
})
export class TextAreaComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  constructor(private cdr: ChangeDetectorRef) { }
  
  ngAfterViewInit () {
    if(this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
    }
    if(this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = this.fields.metaData.type;
    }

    if(this.form.controls[this.fields.key].value) {
      if(typeof(this.form.controls[this.fields.key].value) === 'number') {
        //checking if value has decimal value or not
        const value = this.form.controls[this.fields.key].value%1 === 0 ? this.form.controls[this.fields.key].value : (this.form.controls[this.fields.key].value).toFixed(2);
        this.form.controls[this.fields.key].setValue(value);
      }
    }
    this.cdr.detectChanges();
  }

  onInput(event){
    this.form.controls[this.fields.key].setValue(event.target.value);
    this.form.controls[this.fields.key].markAsTouched();
  }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }

}
