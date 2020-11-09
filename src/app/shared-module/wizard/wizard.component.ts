import { Component, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { Utility } from '../../_helper/utils';

@Component({
  selector: 'app-wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss']
})
export class WizardComponent implements OnInit {
  modalRef: BsModalRef;
  wizardStateSubscription: Subscription;

  // Wizard Tabs
  wizardTabs = [];
  wizardTitle: string = ''

  // Active Tab Fields & Name
  activeTabFormName:string = '';
  activeTabFormFields = []

  @ViewChild('wizardModal', { static: true }) wizardModal;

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
      this.getFormValues(this.wizardTabs[0].controlType)
    });
  }


  getFormValues(formGroup) {
    this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      this.activeTabFormName = result.results[0].array_name;
      this.activeTabFormFields = result.results[0].fields;
    })
  }

  closeModal() {
    this.modalRef.hide();
  }

  openModal() {
    this.modalRef = this.modalService.show(this.wizardModal, { class: 'modal-lg m-0' });
  }

  ngOnDestroy() {
    this.wizardStateSubscription.unsubscribe();
  }

}
