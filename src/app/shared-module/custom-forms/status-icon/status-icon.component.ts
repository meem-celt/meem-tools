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
  @Input() statusConfig = {};
  @Input() status;
  iconKey;
  toolTipKey;
  extraCSS;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if(this.fields?.metaData) {
      this.setConfigs(this.fields.metaData);
    }
    if(this.statusConfig) {
      this.setConfigs(this.statusConfig);
    }
    if (this.form?.controls?.[this.fields.key]?.value) {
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

  setConfigs(config) {
    this.iconKey = config?.['iconKey'] ?? this.iconKey;
    this.toolTipKey = config?.['toolTipKey'] ?? this.toolTipKey;
    this.extraCSS = config?.['extraCSS'] ?? this.extraCSS;
  }
 
}
