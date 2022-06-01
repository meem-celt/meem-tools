import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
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
  @Output() submitEmitter = new EventEmitter<any>();
  @Input() activeFileIndex: number;
  @Input() files = [];
  @Input() tabConfig: any;
  @Input() creativeFileFormats: any;
  @Input() creativeTypes: any[];
  @Input() maxUploadSize: number = 0;
  @Input() submit: number;
  @Input() submitWithoutErrorField: number;
  @Input() isDatatable: boolean;
  wizardTabs = [];
  activeTab = {};
  activeTabIndex: number;
  externalData = {};
  hide = false;
  type: string;
  formSubscription: Subscription;
  form: FormGroup;
  nextTab = -1;
  formValid = false;
  previewValid = false;
  isValid: Array<boolean> = [];
  errorFree: boolean = false;
  constructor(private dataShare: DataShareService, private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.tabConfig?.currentValue) {
      this.tabConfig = changes.tabConfig.currentValue;
      this.activeTabIndex = 0;
      this.wizardTabs = this.tabConfig.tab;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
      this.externalData = {};
    }
    if (changes?.activeFileIndex) {
      if (changes.activeFileIndex?.currentValue === undefined || changes.activeFileIndex?.currentValue === -1 || this.files.length == 0) {
        this.hide = true;
      } else {
        this.hide = true;
        this.dataShare.setLoaderState({ loading: true });
        this.type = null;
        this.activeFileIndex = changes.activeFileIndex.currentValue;
        this.externalData = Object.assign({}, this.files[this.activeFileIndex]);
        this.isValid = this.externalData['isValid'];
        if (this.externalData['file'] || this.externalData['vast_uri'] || this.externalData['type']['key'] == 'Placeholder') {
          this.previewValid = true;
        }
        this.activeTabIndex = 0;
        this.activeTab = this.wizardTabs[this.activeTabIndex];

        setTimeout(() => {
          this.hide = false;
          this.dataShare.setLoaderState({ loading: false });
          this.cdr.detectChanges();
        }, 250);
      }
    }
  }

  setValidation(formValid: boolean, type: string) {
    let valid = this.externalData['isValid'];
    if (type == 'form') {
      if (this.activeTabIndex == 0) {
        this.formValid = formValid;
        valid[0] = (this.formValid && this.previewValid);
      } else {
        valid[this.activeTabIndex] = formValid;
      }
    } else {
      this.previewValid = formValid;
      valid[0] = (this.formValid && this.previewValid);
    }
    this.isValid = valid;
    this.externalData['isValid'] = valid;
    this.setData.emit({ 'isValid': valid });
  }

  saveData(event: any, change?: boolean) {
    this.setData.emit(event);

    if (change) {
      for (let key of Object.keys(event)) {
        if (this.form.contains(key) && this.form.controls[key] && event[key]) {
          this.form.controls[key].setValue(event[key]);
        }
      }
    } else {
      this.externalData = Object.assign({}, this.files[this.activeFileIndex]);
    }

    if (this.nextTab > -1) {
      this.activeTabIndex = this.nextTab;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
      this.nextTab = -1;
    }
    this.cdr.detectChanges();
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
        setTimeout(() => {
          this.type = result.key;
        }, 250);
      } else {
        this.type = '';
      }
    });
  }

  changeTab(index: number) {
    this.nextTab = index;
    this.submitEmitter.emit();
    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    if (this.formSubscription) {
      this.formSubscription.unsubscribe();
    }
  }
}
