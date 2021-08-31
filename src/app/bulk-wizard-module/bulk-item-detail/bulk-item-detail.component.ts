import { Component, Output, EventEmitter, Input, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'bulk-wizard-item-detail',
  templateUrl: './bulk-item-detail.component.html',
  styleUrls: ['./bulk-item-detail.component.scss']
})
export class BulkItemDetailComponent implements OnInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isValid = new EventEmitter<boolean>();
  @Input() tabConfig: any;
  @Input() id: number;

  data: any = [];
  processedData: any = [];
  validations: any = [];
  lineItemSelected = 0;
  serialNumber = 1;
  name: string;
  template: string;
  submit = 0;
  tabs: any;

  constructor(private service: ApiService,
    private utilService: UtilsService,
    private dataShare: DataShareService) { }

  ngOnInit() {
    this.isValid.emit(false);
    this.service.getTabConfiguration(this.tabConfig.controlType + '_' + this.tabConfig.name).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.tabs = result[0].tab;
      }

      this.template = this.tabConfig.meta['nameTemplate'];
      this.name = JSON.parse(sessionStorage.getItem("wizardProcessed"))['name'];
  
      if (this.id) {
  
      } 
      
      if (this.data.length < 1) {
        this.data.push({
          'lineItemName': this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString())
        });
        this.processedData.push({
          'lineItemName': this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString())
        });
        let validation = { 'overall': false };
        for (let i = 0; i < this.tabs.length; i++) {
          validation[this.tabs[i]['controlType']] = false;
        }
        this.validations.push(validation)
        this.serialNumber++;
      }
  
      sessionStorage.setItem("wizardLineItems", JSON.stringify(this.data));
      sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(this.processedData));
      sessionStorage.setItem("wizardValidations", JSON.stringify(this.validations));
    });
  }

  checkAllStatus() {
    if (this.validations && this.validations.length > 0) {
      for (let i = 0; i < this.validations.length; i++) {
        let valid = true;

        for (let i = 0; i < this.tabs.length; i++) {
          valid = valid && this.validations[i][this.tabs[i]['controlType']];
        }

        if (valid) {
          this.validations[i]['overall'] = true;
        }
      }
      
      sessionStorage.setItem("wizardValidations", JSON.stringify(this.validations));

      for (let i = 0; i < this.validations.length; i++) {
        if (!this.validations[i]['overall']) {
          this.isValid.emit(false);
          return;
        }
      }

      this.isValid.emit(true);
    } else {
      this.isValid.emit(false);
    }
  }

  lineItemSelection($event) {
    this.lineItemSelected = $event;
  }

  addLineItem() {
    this.data.push({
      'lineItemName': this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString())
    });
    this.processedData.push({
      'lineItemName': this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString())
    });
    let validation = { 'overall': false };
    for (let i = 0; i < this.tabs.length; i++) {
      validation[this.tabs[i]['controlType']] = false;
    }
    this.validations.push(validation)
    sessionStorage.setItem("wizardLineItems", JSON.stringify(this.data));
    sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(this.processedData));
    sessionStorage.setItem("wizardValidations", JSON.stringify(this.validations));
    this.lineItemSelected = this.data.length - 1;
    this.serialNumber++;
    this.utilService.setToast('Line Item added.', 'success');
  }

  deleteLineItem() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Delete",
      irreversible: true,
      message: "Are you sure you want to delete this Line Item?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {}
        }, {
          text: "Delete",
          class: "btn btn-danger sbh-14 btn-lg",
          onClick: () => {
            this.delete(null);
          }
        }
      ]
    });
  }

  delete(id) {
    if (id) {

    } else {
      this.data.splice(this.lineItemSelected, 1);
      this.processedData.splice(this.lineItemSelected, 1);
      this.validations.splice(this.lineItemSelected, 1);
      sessionStorage.setItem("wizardLineItems", JSON.stringify(this.data));
      sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(this.processedData));
      sessionStorage.setItem("wizardValidations", JSON.stringify(this.validations));
      this.lineItemSelected = this.data.length - 1;
      this.utilService.setToast('Line Item deleted.', 'success');
    }
  }

  updateData(type: string) {
    if (type == 'saveData') {
      this.data = JSON.parse(sessionStorage.getItem("wizardLineItems"));
    } else if ('saveProcessedData') {
      this.processedData = JSON.parse(sessionStorage.getItem("wizardProcessedLineItems"));
    } else {
      this.validations = JSON.parse(sessionStorage.getItem("wizardValidations"));
      this.checkAllStatus();
    }
  }

  updateSubmit() {
    this.submit += 1;
  }

  duplicateLineItem() {
    let newItemData = Object.create(this.data[this.lineItemSelected]);
    let newItemProcessedData = Object.create(this.processedData[this.lineItemSelected]);
    let newValidations = Object.create(this.validations[this.lineItemSelected]);
    newItemData['lineItemName'] = this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString());
    newItemProcessedData['lineItemName'] = this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString());
    this.data.push(newItemData);
    this.processedData.push(newItemProcessedData);
    this.validations.push(newValidations);
    sessionStorage.setItem("wizardLineItems", JSON.stringify(this.data));
    sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(this.processedData));
    sessionStorage.setItem("wizardValidations", JSON.stringify(this.validations));
    this.lineItemSelected = this.data.length - 1;
    this.serialNumber++;
    this.utilService.setToast('Line Item duplicated.', 'success');
  }
}
