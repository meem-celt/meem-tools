import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { UtilsService } from 'src/app/_services/utils.service';
import { debounceTime } from 'rxjs/operators';
@Component({
  selector: 'app-simple-dropdown',
  templateUrl: './simple-dropdown.component.html',
  styleUrls: ['./simple-dropdown.component.scss']
})
export class SimpleDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  options = [{ 'name': 'IS' }, { 'name': 'IS NOT' }];
  showValue: string = '';
  show = false;
  constructor(private cdr: ChangeDetectorRef,
    private utilsService: UtilsService) { }

  ngAfterViewInit() {
    if (this.fields?.metaData?.['hasCustomOptions']) {
      this.options = this.fields.metaData['customOptions'] ? this.fields.metaData['customOptions'] : [];
      if(this.fields.metaData['setCustomOptionsByTime']) {
        this.options = this.utilsService.setDropdownDataByTime(new Date());
      }
      if (this.form['isEditForm']) {
        if (!this.form.controls[this.fields.key].value && this.fields.metaData['defaultOptionOnEdit']) {
          this.form.controls[this.fields.key].setValue(this.fields.metaData['defaultOptionOnEdit']);
          this.showValue = this.fields.metaData['defaultOptionOnEdit'];
        }
      }
    }
    if ((this.form.controls[this.fields.key].value === '' || !this.form.controls[this.fields.key].value) && !this.fields.metaData['hasCustomOptions']) {
      this.form.controls[this.fields.key].setValue('IS');
      this.showValue = 'IS';
    }
    // For initial setup on edit mode.
    this.findValue(this.form.controls[this.fields.key].value);
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      this.findValue(val);
    });
    this.checkToSetCustomOptionsByDate();
    this.setInitialValue();
    this.setCustomErrors();
    this.cdr.detectChanges();
  }

  findValue(val) {
    if (val) {
      if (this.fields.metaData['useID']) {
        let option = this.options[this.options.findIndex(el => el['id'] == val)];
        this.showValue = option['name'];
      } else {
        this.showValue = val;
      }
    } else {
      this.showValue = '';
    }
  }

  setValue(opt, isUnMark?) {
    if (this.fields.metaData['useID']) {
      this.form.controls[this.fields.key].setValue(opt.id);
    } else {
      if (opt.name === 'IS NOT') {
        opt.name = "IS_NOT";
      }
      this.form.controls[this.fields.key].setValue(opt.name);
    }

    if(!isUnMark) {
      this.form.controls[this.fields.key].markAsDirty();
      this.form.controls[this.fields.key].markAsTouched();
    }

    this.show = false;
    this.cdr.detectChanges();
  }

  isSelect(opt) {
    if (opt && opt.name === this.form.controls[this.fields.key].value) {
      return true;
    }
    return false;
  }
  
  setInitialValue() {
     setTimeout(() => {
      if (this.fields?.metaData?.['setInitialValue']?.value) {
        const value = this.fields.metaData['setInitialValue'].value;
        !this.form.controls[this.fields.key].value && value ? this.form.controls[this.fields.key].setValue(value) : '';
        if(this.fields.metaData['setInitialValue'].isDisabled) {
          this.fields.disabled = true;
          this.form.controls[this.fields.key].disable();
        }
      }
     }, 500);
  }

  resetOptionsByTime(date, lookUpKey) {
    if (this.form?.controls?.[lookUpKey]?.touched || this.form?.controls?.[lookUpKey]?.dirty) {
      this.setValue('', true);
      if(this.fields?.metaData?.['setCustomOptionsByDate']?.['setAsMandatory']) {
        this.form.controls[this.fields.key].setErrors({ 'required': 'true' });
        this.form.controls[this.fields.key].markAsUntouched();
      }
    }
    if (this.fields.metaData['setCustomOptionsByTime']) {
      this.options = this.utilsService.setDropdownDataByTime(date, true);
    }
  }
   
  checkToSetCustomOptionsByDate() {
    // check if date selected is today and remove past time values from dropdown
    if (this.fields?.metaData?.['setCustomOptionsByDate']?.['lookUpKey']) {
      const lookUpKey = this.fields.metaData['setCustomOptionsByDate']['lookUpKey'];
      this.form.controls[lookUpKey].valueChanges
      .pipe(debounceTime(500))
      .subscribe(res => {
        let date = new Date();
        if (new Date(res).toString() !== 'Invalid Date') {
          if (new Date().getMonth() === new Date(res).getMonth() && new Date().getDate() === new Date(res).getDate()) {
            this.resetOptionsByTime(date, lookUpKey);
          } else {
            this.options = this.utilsService.setDropdownDataByTime(date);
          }
        } else {
          if (res?.includes(':')) {
            let hr = Number(res.slice(0, res.indexOf(':')));
            const min = Number(res.slice(res.indexOf(':') + 1, res.indexOf(' ')));
            if (!isNaN(hr) && !isNaN(min)) {
              date = new Date(new Date().setHours(res.includes('PM') && hr !== 12 ? hr + 12 : hr === 12 && res.includes('AM') ? 0 : hr, min, 0));
              this.resetOptionsByTime(date, lookUpKey);
            } else {
              this.options = this.utilsService.setDropdownDataByTime(date);
            }
          }
        }
      });
    }
  }

  setCustomErrors() {
    if (this.fields?.metaData?.['setCustomErrors']?.['lookUpKey']) {
      const lookUpKey = this.fields.metaData['setCustomErrors']['lookUpKey'];
      if (this.form?.controls?.[lookUpKey]) {
        this.form.controls[lookUpKey].valueChanges
          .pipe(debounceTime(500))
          .subscribe(value => {
            if (value !== undefined && value !== null) {
              if (!this.form?.controls?.[this.fields.key]?.value) {
                if (this.fields?.metaData?.['setCustomErrors']?.['setAsMandatory']) {
                  this.form.controls[this.fields.key].setErrors({ 'required': 'true' });
                  this.form.controls[this.fields.key].markAsUntouched();
                }
              } else {
                this.form.controls[this.fields.key].setErrors(null);
              }
            }
          });
      }
    }
  }
}
