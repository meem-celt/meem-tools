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
  options = [{'name': 'IS'},{'name': 'IS NOT'}];
  show = false;
  constructor() { }

  ngOnInit() {
    if (this.fields.metaData['hasCustomOptions']) {
      this.options = this.fields.metaData['customOptions'];
      this.form.controls[this.fields.key].setValue(this.fields.metaData['defaultOptionOnEdit']);
    }
    if(this.form.controls[this.fields.key].value === '' || !this.form.controls[this.fields.key].value && !this.fields.metaData['hasCustomOptions']) {
      this.form.controls[this.fields.key].setValue('IS');
    }
  }

  getValue() {
    if (!this.fields.metaData['hasCustomOptions']) {
      let val = this.form.controls[this.fields.key].value === 'IS_NOT' ? 'IS NOT' : this.form.controls[this.fields.key].value;
      return val;
    } else if (this.fields.metaData['hasCustomOptions']) {
      let val = this.form.controls[this.fields.key].value ? this.form.controls[this.fields.key].value['name'] : null;
      return val;
    }
  }

  setValue(opt){
    if (!this.fields.metaData['hasCustomOptions']) {
      if(opt.name === 'IS NOT') {
        opt.name = "IS_NOT";
      }
      this.form.controls[this.fields.key].setValue(opt.name);
    } else if (this.fields.metaData['hasCustomOptions']) {
      this.form.controls[this.fields.key].setValue(opt);
    }
    this.show = false;
  }

  isSelect(opt) {
    if (opt && opt.name === this.form.controls[this.fields.key].value) {
      return true;
    }
    return false;
  }

}
