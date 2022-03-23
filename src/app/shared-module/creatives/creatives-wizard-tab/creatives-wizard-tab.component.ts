import { Component, Input, SimpleChanges } from '@angular/core';
import { FormArray } from '@angular/forms'

@Component({
  selector: 'creatives-wizard-tab',
  templateUrl: './creatives-wizard-tab.component.html',
  styleUrls: ['./creatives-wizard-tab.component.scss']
})
export class CreativesWizardTabComponent {
  @Input() form;
  @Input() activeFileIndex = 0;
  @Input() formFields;
  @Input() files = [];
  @Input() resetToMainTab = false;
  @Input() hide = false;
  @Input() tabConfig: any;
  wizardTabs = [];
  activeTab = {};
  activeTabIndex: number;
  submit = 0;
  externalData = {};
  array: FormArray;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.tabConfig?.currentValue) {
      this.tabConfig = changes.tabConfig.currentValue;
      this.activeTabIndex = 0;
      this.wizardTabs = this.tabConfig.tab;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
    }
  }

  setValidation(formValid: boolean) {

  }

  saveProcessedData(event: any) {
    Object.assign(this.externalData, event);
  }

  outputFormListener(event: any) {

  }
}
