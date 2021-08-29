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
  @Input() data;
  @Input() processedData;
  @Input() tabConfig;
  @Input() id: number;

  form: FormGroup;
  submit = 0;
  wizardTabs: any;
  activeWizardTab: any;
  activeTabIndex = 0;
  loaded = false;

  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getTabs(this.tabConfig.controlType + '_' + this.tabConfig.name);
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardTabs = result[0].tab;
        this.activeWizardTab = this.wizardTabs[this.activeTabIndex];
        this.loaded = true;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    // if (changes.id && changes.id.currentValue) {
    //   this.id = changes.id.currentValue;
    //   this.submit += 1;
    // }
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
    }
    if (changes.processedData && changes.processedData.currentValue) {
      this.processedData = changes.processedData.currentValue;
    }
  }

  submitForm(event) {
    let dataArr = JSON.parse(sessionStorage.getItem("wizardLineItems"));
    dataArr[this.id] = event;
    sessionStorage.setItem("wizardLineItems", JSON.stringify(dataArr));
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
    dataArr[this.id] = event;
    // Object.assign(data, event);
    sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(dataArr));
    // sessionStorage.setItem("fieldsProcessedLineItems", JSON.stringify(changedFieldsArr));
  }

  showData(index) {
    if (this.activeTabIndex != index) {
      this.loaded = false;
      this.submit += 1;
  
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
}
