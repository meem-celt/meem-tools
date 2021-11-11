import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-toggle-field',
  templateUrl: './toggle-field.component.html',
  styleUrls: ['./toggle-field.component.scss']
})
export class ToggleFieldComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  width = 90;
  active;

  activeName = "ACTIVE";
  inActiveName = "INACTIVE";

  constructor(private cdr: ChangeDetectorRef) {
    document.documentElement.style.setProperty('--toggleFieldTransformValue', "65px");
  }

  ngAfterViewInit(): void {
      if (this.form.controls[this.fields.key].value !== undefined) {
        this.active = Boolean(this.form.controls[this.fields.key].value);
      }
      this.form.controls[this.fields.key].valueChanges.subscribe((value) => {
        if (value!== undefined) {
          this.active = Boolean(value);
        }
      });
      this.setCustom();
      setTimeout(() => {
        this.setCustomValue();
      }, 500);
  }

  setCustom() {
    if (this.fields.metaData) {
      if (this.fields.metaData['activeName']) {
        this.activeName = this.fields.metaData['activeName'];
      }
      if (this.fields.metaData['inActiveName']) {
        this.inActiveName = this.fields.metaData['inActiveName'];
      }
      if (this.fields.metaData['width']) {
        this.width = this.fields.metaData['width'];
        document.documentElement.style.setProperty('--toggleFieldTransformValue', (this.width - 25).toString().concat("px"));
      }
    }
  }

  setCustomValue() {
    if (this.fields.metaData) {
      if (this.fields.metaData['initialValue'] && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null)) {
        this.setValue(this.fields.metaData['initialValue']);
      } else {
        if (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null) {
          this.setValue(false);
        }
      }
    } else {
      if (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null) {
        this.setValue(false);
      }
    }
  }

  setValue(value) {
    this.active = value;
    this.form.controls[this.fields.key].setValue(this.active);
  }

  change(event) {
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
    this.form.controls[this.fields.key].setValue(this.active);
  }

  get sliderProperty() {
    return  (this.width - 25).toString().concat('px');
  }

}
