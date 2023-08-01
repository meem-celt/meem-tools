import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { debounceTime } from 'rxjs';

@Component({
  selector: 'app-status-icon',
  templateUrl: './status-icon.component.html'
})
export class StatusIconComponent {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() statusConfig = {};
  @Input() status: any;
  iconKey: string;
  toolTipKey: string;
  iconCSS: string;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    if (this.fields?.metaData) {
      this.setConfigs(this.fields.metaData);
    }
    if (this.statusConfig) {
      this.setConfigs(this.statusConfig);
    }
    if (this.form?.controls?.[this.fields.key]?.value) {
      this.getPriorityData();
    }
    if (this.form?.controls?.[this.fields.key]) {
      this.form.controls[this.fields.key].valueChanges.pipe(debounceTime(500)).subscribe(value => {
        if (value) {
          this.getPriorityData();
          this.cdr.detectChanges();
        }
      });
    }
  }

  getPriorityData() {
    /**
      meta = {
        "checkForPriorityStatus": {
           "primaryKey": "xyz",
           "subKey": "icon"
        }
      }
      This function looks if form has control (xyz in this case) and has value.
      If true, value of control (xyz) will be final status.
    */
    const meta = this.fields?.metaData?.['checkForPriorityStatus'] ?? {};
    if (meta?.['subKey'] && meta['primaryKey'] && this.form.controls?.[meta['primaryKey']]?.value && this.form.controls?.[meta['primaryKey']].value[meta['subKey']]) {
      this.status = this.form.controls?.[meta['primaryKey']].value;
    } else {
      this.status = this.form.controls[this.fields.key].value;
    }
  }
  
  setConfigs(config: any) {
    this.iconKey = config?.['iconKey'] ?? this.iconKey;
    this.toolTipKey = config?.['toolTipKey'] ?? this.toolTipKey;
    this.iconCSS =  config?.['iconCSS'] ?? this.iconCSS;
  }
}
