import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-simple-dropdown',
  templateUrl: './simple-dropdown.component.html',
  styleUrls: ['./simple-dropdown.component.scss']
})
export class SimpleDropdownComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  operatorValue;
  options = [{'name': 'IS'},{'name': 'IS_NOT'}];
  show = false;
  constructor() { }

  ngOnInit() {
    if(this.form.controls[this.fields.key].value === ''){
      this.form.controls[this.fields.key].setValue('IS');
    }
  }

  getValue() {
     return this.form.controls[this.fields.key].value;
  }

  setValue(opt){
    this.form.controls[this.fields.key].setValue(opt.name);
    this.show = false;
  }

}
