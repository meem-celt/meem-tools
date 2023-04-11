import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-radio',
  templateUrl: './radio.component.html',
  styleUrls: ['./radio.component.scss']
})
export class RadioComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  options: any[];
  disabled: boolean = false;
  vertical = false;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if (this.fields?.metaData?.['vertical']) {
      this.vertical = true;
    }
    this.getOptions();
    this.disable();
  }

  getOptions() {
    this.service.getBaseURL(this.fields.url).subscribe(result => {
      this.options = result['results'];
      setTimeout(() => {
        if (this.fields.metaData['defaultValue'] && !this.form.controls[this.fields.key].value) {
          const option = this.options.filter(el => el.name === this.fields.metaData['defaultValue']);
          if (option.length > 0) {
            /* If you want to emit name and not id for options, set useName in metadata */
            if (this.fields.metaData['useIdName']) {
              this.form.controls[this.fields.key].setValue(option[0]);
            } else if (this.fields.metaData['useName']) {
              this.form.controls[this.fields.key].setValue(option[0].name);
            } else {
              this.form.controls[this.fields.key].setValue(option[0].id);
            }
          }
        }
        this.cdr.detectChanges();
      }, 500);
    });
  }

  disable() {
    if (this.fields?.metaData?.['disableByDefault'] || (this.form['isEditForm'] && this.fields.isDisabledOnUpdate)) {
      this.disabled = true;      
    }
  }

  setValue(option) {
    /* If you want to emit name and not id for options, set useName in metadata */
    if (this.fields.metaData['useIdName']) {
      this.form.controls[this.fields.key].setValue(option);
    } else if (this.fields.metaData['useName']) {
      this.form.controls[this.fields.key].setValue(Array.isArray(option) ? option[0].name : option.name);
    } else {
      this.form.controls[this.fields.key].setValue(Array.isArray(option) ? option[0].id : option.id);
    }
    
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
  }
}

