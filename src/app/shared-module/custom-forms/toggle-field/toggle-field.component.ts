import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-toggle-field',
  templateUrl: './toggle-field.component.html',
  styleUrls: ['./toggle-field.component.scss']
})
export class ToggleFieldComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  active = false;

  constructor() { }

  ngAfterViewInit(): void {
    if(this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      this.active = this.form.controls[this.fields.key].value;
    }
  }

  change(event) {
    this.form.controls[this.fields.key].setValue(this.active);
  }
}
