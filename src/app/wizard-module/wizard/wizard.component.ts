import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { BulkUpload } from '../_service/bulkUpload.service';

@Component({
  selector: 'wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss'],
  host: {
    class: 'h-100'
  }
})
export class WizardComponent implements OnInit, OnDestroy {
  @Input() name: string;
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;

  wizardTitle: string;
  wizardTabs: any;
  displayData = {};
  activeWizardTab: any;
  server: string = '';
  activeTabIndex: number = 0;
  jump: number = 0;
  id: number;
  caption: string = "Enter Details";
  submit = 0;
  loaded = false;
  title = "";
  isFormValid = false;
  wizardData: any;
  dataTableHeight: string;

  changeTabFlag = 0;
  listenToValue: string = '';
  listenToValueURL: string = '';

  constructor(private modalService: BsModalService,
    private snackBarService: SnackbarService,
    private service: ApiService) { }

  ngOnInit(): void {
    this.getTabs(this.name);
    this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
  }

  closeModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  confirmModalCloseFunc() {
    this.ngOnDestroy();
  }

  openModal() {
    // this.modalService.show(this.wizardModal, { id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard', ignoreBackdropClick: true, keyboard: false });
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardData = result[0];
        this.wizardTitle = result[0]['title'];
        this.wizardTabs = result[0].tab;
        this.changeTab(true);
        this.setWizardData();

        // Check if it has listener value.
        if (result[0]['meta'] && result[0]['listenToValue']) {
          this.listenToValue = result[0]['listenToValue'];
          this.listenToValueURL = result[0]['listenToValueURL'];
        }
      }
    });
  }

  setWizardData() {
    sessionStorage.setItem("wizard", JSON.stringify(BulkUpload.response()));
    sessionStorage.setItem("wizardProcessed", JSON.stringify(BulkUpload.response()));
    this.loaded = true;
  }

  handleTabChanged(jump) {
    this.changeTabFlag = jump;
    this.submit += 1;
    this.jump += jump;
    setTimeout(() => {
      this.changeTabFlag = 0;
    }, 1500);
  }

  changeTab($event) {
    this.changeTabFlag = 0;
    this.activeTabIndex = this.jump;
    this.activeWizardTab = this.wizardTabs[this.activeTabIndex];
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("title")) {

      if (sessionStorage.getItem("wizard")) {
        if (JSON.parse(sessionStorage.getItem("wizard"))[this.listenToValue]) {
          this[this.listenToValue] = JSON.parse(sessionStorage.getItem("wizard"))[this.listenToValue]['name'];
        }
      }

      if (this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("title")) {
        this.title = this.activeWizardTab.meta['title'];
      } else {
        this.title = null;
      }
    }
  }

  get keyValue() {
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta') && this.activeWizardTab['meta'].hasOwnProperty('getkey')) {
      const key = this.activeWizardTab['meta']['getKey'];
      const data = JSON.parse(sessionStorage.getItem("wizard"));
      if (data && data.hasOwnProperty(key)) {
        return data[key];
      }
    }
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta') && this.activeWizardTab['meta'].hasOwnProperty('getProcessedkey')) {
      const key = this.activeWizardTab['meta']['getProcessedkey'];
      const data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
      if (data && data.hasOwnProperty(key)) {
        return data[key];
      }
    }
    return undefined;
  }

  submitWizard() {
    if (this.wizardData && this.wizardData['url']) {
      const url = this.wizardData['url'];
      const data = sessionStorage.getItem('wizardProcessed');
      this.service.postBaseURL(url, data).subscribe(result => {
        if (result) {
          this.snackBarService.add({
            msg: "Bulk Goal Created",
            timeout: 5000,
            action: [{
              text: "Close",
              onClick: (snack) => {
                this.snackBarService.remove(snack);
              }
            }]
          });
          this.ngOnDestroy();
        }
      }, (error) => {
        console.log(error);
      });
    }
  }

  ngOnDestroy() {
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    sessionStorage.removeItem("wizard");
    sessionStorage.removeItem("wizardProcessed");
    this.modalService.hide(22);
    this.modalService.hide(12);
  }
}
