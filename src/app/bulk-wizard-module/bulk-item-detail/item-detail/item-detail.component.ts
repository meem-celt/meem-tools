import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'bulk-wizard-detail',
  templateUrl: './item-detail.component.html',
  styleUrls: ['./item-detail.component.scss']
})
export class ItemDetailComponent implements OnInit, OnChanges {
  @Output() public deleteLineItem = new EventEmitter<void>();
  @Output() public duplicateLineItem = new EventEmitter<void>();
  @Output() public updateData = new EventEmitter<string>();
  @Output() public updateSubmit = new EventEmitter<void>();
  @Input() data;
  @Input() processedData;
  @Input() validations;
  @Input() tabConfig;
  @Input() id: number;
  @Input() submit;

  form: FormGroup;
  wizardTabs: any;
  activeWizardTab: any;
  activeTabIndex = 0;
  loaded = false;
  preset = 'LineItemTargetingPreset';
  isReset = false;
  isUpdate = false;

  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getTabs(this.tabConfig.controlType + '_' + this.tabConfig.name);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.submit && changes.submit.currentValue) {
      this.submit = changes.submit.currentValue;
    }
    if (changes.id && changes.id.currentValue) {
      this.id = changes.id.currentValue;
    }
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
    }
    if (changes.processedData && changes.processedData.currentValue) {
      this.processedData = changes.processedData.currentValue;
    }
    if (changes.validations && changes.validations.currentValue) {
      this.validations = changes.validations.currentValue;
    }
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardTabs = result[0].tab;
        this.activeWizardTab = this.wizardTabs[0];
        this.loaded = true;
      }
    });
  }

  submitForm(event) {
    let dataArr = JSON.parse(sessionStorage.getItem("wizardLineItems"));
    Object.assign(dataArr[this.id], event);
    sessionStorage.setItem("wizardLineItems", JSON.stringify(dataArr));
    this.updateData.emit('saveData');
  }

  saveProcessedData(event) {
    let dataArr = JSON.parse(sessionStorage.getItem("wizardProcessedLineItems"));

    // let changedFieldsArrArr = JSON.parse(sessionStorage.getItem("fieldsProcessedLineItems"));
    // if (!dataArr) {
    //   dataArr = [];
    // }
    // if (!changedFieldsArrArr) {
    //   changedFieldsArrArr = [];
    // }
    // changedFieldsArr = changedFieldsArr.concat(Object.keys(event));
    Object.assign(dataArr[this.id], event);
    sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(dataArr));
    // sessionStorage.setItem("fieldsProcessedLineItems", JSON.stringify(changedFieldsArr));

    this.updateData.emit('saveProcessedData');
  }

  showData(index) {
    if (this.activeTabIndex != index) {
      this.updateSubmit.emit();
      this.loaded = false;
  
      setTimeout(() => {
        this.activeTabIndex = index;
        this.activeWizardTab = this.wizardTabs[this.activeTabIndex];
        this.loaded = true;
      }, 50);
    }
  }

  deleteItem() {
    this.deleteLineItem.emit();
  }

  duplicateItem() {
    this.updateSubmit.emit();

    setTimeout(() => {
      this.duplicateLineItem.emit();
    }, 50);
  }
  
  setValidation(form: string, event: boolean) {
    setTimeout(() => {
      this.validations[form] = event;
    }, 50);
    let dataArr = JSON.parse(sessionStorage.getItem("wizardValidations"));
    dataArr[this.id][form] = event;
    sessionStorage.setItem("wizardValidations", JSON.stringify(dataArr));
    this.updateData.emit('validation');
  }
}
