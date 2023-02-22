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

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if (this.form.controls[this.fields.key].value) {
       this.status = this.form.controls[this.fields.key].value;
    }
    this.cdr.detectChanges();
  }
 
}
