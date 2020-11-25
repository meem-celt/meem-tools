import { Component, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';

@Component({
  selector: 'app-wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss']
})
export class WizardComponent implements OnInit {
  modalRef1: BsModalRef;
  modalRef2: BsModalRef;
  wizardStateSubscription: Subscription;

  // Created Line Item Object
  lineItemCreate = {};

  // Wizard Tabs
  wizardTabs = [];
  wizardTitle: string = ''

  // Active Tab Fields & Name
  activeTab = {};
  activeTabIndex = 0;
  activeTabFormName:string = '';

  @ViewChild('wizardModal', { static: true }) wizardModal;
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;

  constructor(
    private modalService: BsModalService,
    private service: ApiService,
    private dataShare: DataShareService
  ) { }

  ngOnInit(): void {
    this.wizardStateSubscription = this.dataShare.getWizardState().subscribe(state => {
      if (state['open']) {
        this.openModal();
        this.getTabs(state['type'])
        this.wizardTitle = state['title'];
      }
    })
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      this.wizardTabs = result[0].tab;

      // Set initial state for the wizard
      this.activeTab = this.wizardTabs[this.activeTabIndex];
      this.activeTabFormName = this.activeTab['name'];
    });
  }

  handleTabChanged(val) {
    if (val === 'l' && this.activeTabIndex > 0) {
      this.activeTabIndex = this.activeTabIndex - 1;
    } else if (val === 'r' && this.activeTabIndex < this.wizardTabs.length) {
      this.activeTabIndex = this.activeTabIndex + 1;
    }
    this.activeTab = this.wizardTabs[this.activeTabIndex];
    this.activeTabFormName = this.activeTab['name'];
  }

  handleCreateSuccess(data) {
    this.lineItemCreate = data;
    this.confirmModalCloseFunc();
  }

  confirmModalCloseFunc() {
    this.modalService.hide(22);
    this.modalService.hide(12);
    localStorage.removeItem('lineItem');
    this.activeTabIndex = 0;
  }

  closeModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md'});
  }

  openModal() {
    this.modalService.show(this.wizardModal, { id: 12, class: 'modal-lg m-0' });
  }

  ngOnDestroy() {
    this.wizardStateSubscription.unsubscribe();
  }

}
