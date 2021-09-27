import { Component, Input, ViewChild, ElementRef, HostListener, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-radio',
  templateUrl: './radio.component.html',
  styleUrls: ['./radio.component.scss']
})
export class RadioComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  options: any[];

  constructor(private service: ApiService) {
  }

  ngAfterViewInit() {
    this.getOptions();
  }

  getOptions() {
    this.service.getBaseURL(this.fields.url).subscribe(result => {
      this.options = result['results'];
      if (this.fields.metaData['defaultValue'] && !this.form.controls[this.fields.key].value) {
        const option = this.options.filter(el => el.name === this.fields.metaData['defaultValue']);
        if (option.length > 0) {
          /* If you want to emit name and not id for options, set useName in metadata */
          if (this.fields.metaData['useName']) {
            this.form.controls[this.fields.key].setValue(option[0].name);
          } else {
            this.form.controls[this.fields.key].setValue(option[0].id);
          }
        }
      }
    });
  }

  setValue(option) {
    /* If you want to emit name and not id for options, set useName in metadata */
    if (this.fields.metaData['useName']) {
      this.form.controls[this.fields.key].setValue(option.name);
    } else {
      this.form.controls[this.fields.key].setValue(option.id);
    }
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
    this.checkForUserInput();
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput() {
    if (!this.form.controls[this.fields.key].value) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ "customError": "This is a mandatory field" });
      }
    } else {
      this.form.controls[this.fields.key].setErrors(null);
    }
  }
}

