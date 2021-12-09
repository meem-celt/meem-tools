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
  options = [{ 'name': 'IS' }, { 'name': 'IS NOT' }];
  showValue: string = '';
  show = false;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if (this.fields.metaData['hasCustomOptions']) {
      this.options = this.fields.metaData['customOptions'];
      if (this.form['isEditForm']) {
        setTimeout(() => {
          if (!this.form.controls[this.fields.key].value && this.fields.metaData['defaultOptionOnEdit']) {
            this.form.controls[this.fields.key].setValue(this.fields.metaData['defaultOptionOnEdit']);
            this.showValue = this.fields.metaData['defaultOptionOnEdit'];
          }
          if (this.form.controls[this.fields.key].value) {
            if (this.fields.metaData['useID']) {
              let option = this.options[this.options.findIndex(el => el['id'] == this.form.controls[this.fields.key].value)];
              this.showValue = option['name'];
            } else {
              this.showValue = this.form.controls[this.fields.key].value;
            }
          }
        }, 1000);
      }
    }
    if (this.form.controls[this.fields.key].value === '' || !this.form.controls[this.fields.key].value && !this.fields.metaData['hasCustomOptions']) {
      this.form.controls[this.fields.key].setValue('IS');
      this.showValue = 'IS';
    }
    this.cdr.detectChanges();
  }

  setValue(opt) {
    if (this.fields.metaData['useID']) {
      this.form.controls[this.fields.key].setValue(opt.id);
    } else {
      if (opt.name === 'IS NOT') {
        opt.name = "IS_NOT";
      }
      this.form.controls[this.fields.key].setValue(opt.name);
    }

    this.showValue = opt.name;
    this.show = false;
  }

  isSelect(opt) {
    if (opt && opt.name === this.form.controls[this.fields.key].value) {
      return true;
    }
    return false;
  }
}
