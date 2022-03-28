import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms'
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'creatives-wizard-tab',
  templateUrl: './creatives-wizard-tab.component.html',
  styleUrls: ['./creatives-wizard-tab.component.scss']
})
export class CreativesWizardTabComponent implements OnChanges {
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
      this.externalData = Object.assign(this.externalData, this.files[this.activeFileIndex]);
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

  saveData(event: any) {
    this.externalData = Object.assign(this.externalData, event);
    this.setData.emit(event);
  }

  outputFormListener(event: FormGroup) {

  }
}
