import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';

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
  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if (this.fields.metaData['hasCustomOptions']) {
      this.options = this.fields.metaData['customOptions'];
      if (this.form['isEditForm']) {
        if (!this.form.controls[this.fields.key].value) {
          this.form.controls[this.fields.key].setValue(this.fields.metaData['defaultOptionOnEdit']);
        }  else if (this.form.controls[this.fields.key].value && !this.form.controls[this.fields.key].value['id']) {
          let opt = this.options.find(opt => opt['id'] === this.form.controls[this.fields.key].value);
          this.setValue(opt);
        }
      }
    }
    if ((this.form.controls[this.fields.key].value === '' || !this.form.controls[this.fields.key].value) && !this.fields.metaData['hasCustomOptions']) {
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
    if (opt) {
      if (!this.fields.metaData['hasCustomOptions']) {
        if (opt.name === 'IS NOT') {
          opt.name = "IS_NOT";
        }
        this.form.controls[this.fields.key].setValue(opt.name);
      } else if (this.fields.metaData['hasCustomOptions']) {
        this.form.controls[this.fields.key].setValue(opt);
      }
    } else {
      this.form.controls[this.fields.key].setValue(null);
    } 
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
    this.show = false;
    this.cdr.detectChanges();
  }

  isSelect(opt) {
    if (opt && opt.name === this.form.controls[this.fields.key].value) {
      return true;
    }
    return false;
  }
}
