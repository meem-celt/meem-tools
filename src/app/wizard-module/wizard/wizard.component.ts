import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { BulkUpload } from '../_service/bulkUpload.service';
import { WizardService } from '../_service/wizard.service';

@Component({
  selector: 'wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss']
})
export class WizardComponent implements OnInit, OnDestroy {
  modalRef1: BsModalRef;
  modalRef2: BsModalRef;
  @ViewChild('wizardModal', { static: true }) wizardModal;
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;

  wizardTitle: string;
  wizardTabs: any;
  activeWizardTab: any;
  activeTabIndex: number = 0;
  jump: number = 0;
  id: number;
  caption: string = "Enter Details";
  submit = 0;
  loaded = false;
  title = "";
  isFormValid = false;

  constructor(private modalService: BsModalService,
    private wizardService: WizardService,
    private service: ApiService) { }

  ngOnInit(): void {
    this.wizardService.getToggleWizard().subscribe(state => {
      if (state && state.hasOwnProperty('open') && state.hasOwnProperty('type') && state['open']) {
        this.openModal();
        this.getTabs(state['type']);
      }
    });
  }

  closeModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
    this.ngOnDestroy();
  }

  confirmModalCloseFunc() {
    this.modalService.hide(22);
    this.modalService.hide(12);
    this.ngOnDestroy();
  } 

  openModal() {
    this.modalService.show(this.wizardModal, { id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard', ignoreBackdropClick: true, keyboard: false });
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardTitle = result[0]['title'];
        this.wizardTabs = result[0].tab;
        this.changeTab(true);
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    sessionStorage.setItem("wizard", JSON.stringify(BulkUpload.response()));
    this.loaded =true;
  }

  handleTabChanged(jump) {
    this.submit += 1;
    this.jump += jump;
  }

  changeTab($event) {
    this.activeTabIndex = this.jump;
    this.activeWizardTab = this.wizardTabs[this.activeTabIndex];
    if (this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("title")) {
      this.title = this.activeWizardTab.meta['title'];
    } else {
      this.title = null;
    }
  }

  ngOnDestroy() {
    sessionStorage.removeItem("wizard");
    window.location.reload();
  }

  get isNextValid() {
    if (this.activeWizardTab.controlType === "basicDetailsComponent") {
      return this.isFormValid;
    } else {
      return true;
    }
  }

}
