import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms'
import { Subscription } from 'rxjs';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'creatives-wizard-tab',
  templateUrl: './creatives-wizard-tab.component.html',
  styleUrls: ['./creatives-wizard-tab.component.scss']
})
export class CreativesWizardTabComponent implements OnChanges, OnDestroy {
  @Output() setData = new EventEmitter<any>();
  @Input() activeFileIndex: number;
  @Input() files = [];
  @Input() tabConfig: any;
  @Input() creativeFileFormats: any;
  @Input() creativeTypes: any[];
  wizardTabs = [];
  activeTab = {};
  activeTabIndex: number;
  submit = 0;
  externalData = {};
  hide = false;
  type: string;
  formSubscription: Subscription;
  form: FormGroup;

  constructor(private dataShare: DataShareService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.tabConfig?.currentValue) {
      this.tabConfig = changes.tabConfig.currentValue;
      this.activeTabIndex = 0;
      this.wizardTabs = this.tabConfig.tab;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
      this.externalData = {};
    }
    if (changes?.activeFileIndex?.currentValue !== undefined && this.files.length > 0) {
      this.hide = true;
      this.dataShare.setLoaderState({ loading: true });
      this.activeFileIndex = changes.activeFileIndex.currentValue;
      this.externalData = Object.assign({}, this.files[this.activeFileIndex]);
      this.activeTabIndex = 0;
      this.activeTab = this.wizardTabs[this.activeTabIndex];

      setTimeout(() => {
        this.hide = false;
        this.dataShare.setLoaderState({ loading: false });
      }, 250);
    }
  }

  setValidation(formValid: boolean) {

  }

  saveData(event: any, change?: boolean) {
    this.setData.emit(event);

    if (change) {
      for (let key of Object.keys(event)) {
        if (this.form.contains(key)) {
          this.form.controls[key].setValue(event[key]);
        }
      }
    } else {
      this.externalData = Object.assign({}, this.files[this.activeFileIndex]);
    }
  }

  outputFormListener(event: FormGroup) {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
    this.form = event;
    if (!this.form.contains('type')) {
      return;
    }
    this.formSubscription = this.form.controls['type'].valueChanges.subscribe(result => {
      if (result) {
        this.type = result.key;
      } else {
        this.type = '';
      }
    });
  }

  ngOnDestroy(): void {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
  }
}
