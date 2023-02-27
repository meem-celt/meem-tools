import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-status-icon',
  templateUrl: './status-icon.component.html',
  styleUrls: ['./status-icon.component.scss']
})
export class StatusIconComponent {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  status;
  iconKey;
  toolTipKey;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if(this.fields?.metaData) {
      this.iconKey = this.fields.metaData?.iconKey ?? this.iconKey;
      this.toolTipKey = this.fields.metaData?.toolTipKey ?? this.toolTipKey;
    }
    if (this.form.controls[this.fields.key].value) {
       this.status = this.form.controls[this.fields.key].value;
    }
    if(this.form?.controls?.[this.fields.key]) {
      this.form.controls[this.fields.key].valueChanges.subscribe(value => {
          if(value) {
            this.status = value;
            this.cdr.detectChanges();
          }
      });
    }
    this.cdr.detectChanges();
  }
 
}
