import { Component, OnInit, Input, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-simple-dropdown',
  templateUrl: './simple-dropdown.component.html',
  styleUrls: ['./simple-dropdown.component.scss']
})
export class SimpleDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  operatorValue;
  options = [{ 'name': 'IS' }, { 'name': 'IS NOT' }];
  show = false;
  constructor(private fieldCS: FieldControlService) { }

  ngAfterViewInit() {
    if (this.fields.metaData['hasCustomOptions']) {
      this.options = this.fields.metaData['customOptions'];
      if (this.form['isEditForm'] && !this.form.controls[this.fields.key].value) {
        this.form.controls[this.fields.key].setValue(this.fields.metaData['defaultOptionOnEdit']);
      } else {
        let opt = this.options.find(item => item.name === this.form.controls[this.fields.key].value);
        this.form.controls[this.fields.key].setValue(opt);
      }
    }
    if (this.form.controls[this.fields.key].value === '' || !this.form.controls[this.fields.key].value && !this.fields.metaData['hasCustomOptions']) {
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

  setValue(opt) {
    if (!this.fields.metaData['hasCustomOptions']) {
      if (opt.name === 'IS NOT') {
        opt.name = "IS_NOT";
      }
      this.form.controls[this.fields.key].setValue(opt.name);
    } else if (this.fields.metaData['hasCustomOptions']) {
      this.form.controls[this.fields.key].setValue(opt);
    }
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
    this.show = false;
  }

  isSelect(opt) {
    if (opt && opt.name === this.form.controls[this.fields.key].value) {
      return true;
    }
    return false;
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput() {
    this.fieldCS.checkInput(this.form, this.fields);
  }
}
