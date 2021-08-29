import { Component, Output, EventEmitter, Input, AfterViewInit, OnInit } from '@angular/core';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'bulk-wizard-item-detail',
  templateUrl: './bulk-item-detail.component.html',
  styleUrls: ['./bulk-item-detail.component.scss']
})
export class BulkItemDetailComponent implements OnInit, AfterViewInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isValid = new EventEmitter<boolean>();
  @Output() public emitOverrideTitle = new EventEmitter<string>();
  @Input() submit: number;
  @Input() tabConfig: any;
  @Input() id: number;

  data: any = [];
  processedData: any = [];
  lineItemSelected = 0;

  bulkOperationType: string;
  existingBulkOperationURL: string;

  adServer = undefined;
  selectedGoalIndex = undefined;
  existing = undefined;

  adServerFilters = "";
  serialNumber = 1;

  name: string;
  template: string;

  constructor(private service: ApiService,
    private snackbarService: SnackbarService,
    private dataShare: DataShareService) { }

  ngOnInit() {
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
      this.serialNumber++;
    }
  }

  ngAfterViewInit() {
    this.isValid.emit(true);
  }

  checkAllStatus() {
    // let allGoals = [].concat.apply([], this.data.map(el => el.goals));
    // let status = [...new Set(allGoals.map(el => el.formValidationStatus))];
    // if (status.length === 1 && status[0].toString().toLowerCase() === 'completed') {
    //   this.tabNotmoved.emit(1 + this.changeTabFlag);
    //   this.valueUpdated.emit(true);
    //   // this.isValid.emit(Boolean(status[0]));
    // } else if (allGoals.length === 0 && this.changeTabFlag === -1) {
    //   this.tabNotmoved.emit(1 + this.changeTabFlag);
    //   this.valueUpdated.emit(true);
    // } else {
    //   this.tabNotmoved.emit(1);
    //   this.snackbarService.add({
    //     html: "<span class='icon2-failed' style='font-size: 14px;'><span class='path1'></span><span class='path2'></span><span class='path3'></span></span><span class='ml-2 d-color op5'>Form is incomplete</span>",
    //     msg: 'forms is incomplete',
    //     action: [
    //       {
    //         text: "Close",
    //         onClick: () => {
    //           this.snackbarService.clear();
    //         }
    //       }],
    //     timeout: 4000
    //   });
    // }
  }

  lineItemSelection($event) {
    setTimeout(() => {
      this.data = JSON.parse(sessionStorage.getItem("wizardLineItems"));
      this.processedData = JSON.parse(sessionStorage.getItem("wizardProcessedLineItems"));
      this.lineItemSelected = $event;
    }, 50);
  }

  addLineItem() {
    this.data.push({
      'lineItemName': this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString())
    });
    this.processedData.push({
      'lineItemName': this.template.replace('{package}', this.name).replace('{serial}', this.serialNumber.toString())
    });
    sessionStorage.setItem("wizardLineItems", JSON.stringify(this.data));
    sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(this.processedData));
    this.lineItemSelected = this.data.length - 1;
    this.serialNumber++;
  }

  deleteLineItem() {
    this.dataShare.showDialogBox({
      icon: "icon2-delete",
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
      sessionStorage.setItem("wizardLineItems", JSON.stringify(this.data));
      sessionStorage.setItem("wizardProcessedLineItems", JSON.stringify(this.processedData));
    }
  }
}
