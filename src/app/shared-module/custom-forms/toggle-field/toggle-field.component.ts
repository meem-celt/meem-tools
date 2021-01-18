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

  active = false;

  activeName = "ACTIVE";
  inActiveName = "INACTIVE";

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    if(this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value 
                                && this.form.controls[this.fields.key].value !== undefined) {
      this.active = this.form.controls[this.fields.key].value;
    } else {
      this.form.controls[this.fields.key].setValue(this.active);
    }
    this.setCustomName();
  }

  setCustomName() {
    if (this.fields.metaData) {
      if (this.fields.metaData['activeName']) {
        this.activeName = this.fields.metaData['activeName'];
      }
      if (this.fields.metaData['inActiveName']) {
        this.inActiveName = this.fields.metaData['inActiveName'];
      }
    }
    this.cdr.detectChanges();
  }

  change(event) {
    this.form.controls[this.fields.key].setValue(this.active);
  }
}
