import { AfterViewInit, ChangeDetectorRef, Component, Input, ViewChild, ElementRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-toggle-field',
  templateUrl: './toggle-field.component.html',
  styleUrls: ['./toggle-field.component.scss']
})
export class ToggleFieldComponent implements AfterViewInit {
  @ViewChild('toggle') toggleRef: ElementRef;
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() isTargeting: boolean;
  width: number;
  active: boolean;
  isDisabled = false;
  activeName = "ACTIVE";
  inActiveName = "INACTIVE";

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    if (this.fields?.metaData?.enableBySessionData && sessionStorage.getItem('wizard') 
      && JSON.parse(sessionStorage.getItem('wizard'))?.[this.fields.metaData.enableBySessionData]) {
        this.active = true;
    }
    if (this.form.controls[this.fields.key].value !== undefined) {
      this.active = Boolean(this.form.controls[this.fields.key].value);
    }
    if (this.fields?.metaData?.disabledByDefault) {
      this.isDisabled = true;
    }
    this.form.controls[this.fields.key].valueChanges.subscribe((value) => {
      if (value !== undefined) {
        this.active = Boolean(value);
      }
    });
    this.setCustom();
    setTimeout(() => {
      this.setCustomValue();
    }, 500);
    this.cdr.detectChanges();
  }

  setCustom() {
    this.toggleRef.nativeElement.style.width = '90px';

    if (this.fields.metaData) {
      if (this.fields.metaData['activeName']) {
        this.activeName = this.fields.metaData['activeName'];
      }
      if (this.fields.metaData['inActiveName']) {
        this.inActiveName = this.fields.metaData['inActiveName'];
      }
      if (this.fields.metaData['width']) {
        this.toggleRef.nativeElement.style.width = this.fields.metaData['width'] + 'px';
      }
    }
    
    this.setFieldTransform();
  }

  setFieldTransform() {
    let offsetWidth = parseInt(this.toggleRef.nativeElement.getBoundingClientRect().width);

    if (offsetWidth != 0) {
      this.toggleRef.nativeElement.style.setProperty('--toggleFieldTransformValue', (offsetWidth - 24).toString().concat('px'));
      this.width = offsetWidth;
    }
      
    if (offsetWidth == 0 || !this.width || this.width != offsetWidth) {
      setTimeout(() => {
        this.setFieldTransform();
      }, 150);
    }
  }

  setCustomValue() {
    if (this.fields.metaData && this.fields.metaData['initialValue']) {
      if (this.fields.metaData['initialValue'] && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null || this.form.controls[this.fields.key].value === '')) {
        this.setValue(this.fields.metaData['initialValue']);
      } else {
        if (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null) {
          this.setValue(false);
        } else {
          this.setValue(this.form.controls[this.fields.key].value);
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
    this.cdr.detectChanges();
  }

  change(event) {
    this.isDisabled = true;
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
    this.form.controls[this.fields.key].setValue(this.active);
    setTimeout(()=>{
      this.isDisabled = false;
    }, 500);
  }
}
