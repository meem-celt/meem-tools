import { Component, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { WizardService } from './_service/wizard.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss']
})
export class WizardComponent {
  modalRef1: BsModalRef;
  modalRef2: BsModalRef;
  wizardStateSubscription: Subscription;

  // Created Line Item Object
  dataObj = {};

  // Caption
  caption: string = '';

  // Edit Id
  id = null;

  // Wizard Tabs
  wizardTabs = [];
  wizardTitle: string = ''

  // Active Tab Fields & Name
  activeTab = {};
  activeTabIndex = 0;
  activeTabFormName: string = '';
  pageName;
  createAnother: Boolean = false;
  isConfigDisabled:Boolean;
  isDuplicateData:Boolean;
  errorMessage;
  disable = false;
  
  // Mixpanel
  activityStartTime = 0;

  @ViewChild('wizardModal', { static: true }) wizardModal;

  constructor(
    private modalService: BsModalService,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private wizardService: WizardService
  ) {
    this.wizardStateSubscription = this.dataShare.getWizardState().subscribe(state => {
      if (state['open']) {
        if (state['id']) {
          this.id = state['id'];
          this.getCaptionDetails(state['type']);
          this.service.getTargetingTabLineItemDetails(this.id).subscribe(result => {
            this.dataObj = result.lineItemDetails;
          });
        } else {
          this.id = null;
        }
        this.openModal();
        this.getTabs(state['type'])
        this.wizardTitle = state['title'];
        this.pageName = state['type'];
        this.createAnother = state['createAnother'];
        this.isConfigDisabled = state['isConfigDisabled'];
        this.errorMessage = state['errorMessage'];
        this.isDuplicateData = state['duplicateData'];
        this.dataShare.setDuplicateData(this.isDuplicateData);
        document.querySelector("body").style.overflow = "hidden";
      } else {
        document.querySelector("body").style.overflow = "auto";
      }
    })

    this.wizardService.getClearDisplayData().subscribe(result => {
      if (result) {
        this.dataObj = {};
      }
    })
    this.activityStartTime = new Date().getTime();
  }


  getCaptionDetails(type) {
    if (type === 'lineItemWizard') {
      this.service.getLineItemCaptionData(this.id).subscribe(result => {
        if (result.lead && result.lead.advertiser) {
          this.caption = result.lead.advertiser.name;
        }
        if (result.lead && result.lead.brand) {
          this.caption += ` | ${result.lead.brand.name}`
        }
        if (result.lineItemOption) {
          this.caption += ` | ${result.lineItemOption.name}`;
        }
      })
    }
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardTabs = result[0].tab;
        this.wizardService.setEditModesTabVisited(new Array(this.wizardTabs.length).fill(false));

        // Set initial state for the wizard
        this.activeTab = this.wizardTabs[this.activeTabIndex];
        this.activeTabFormName = this.activeTab['displayName'] ? this.activeTab['displayName'] : this.activeTab['name'];
      }
    });
  }

  handleTabChanged(val) {
    if (val === 'l' && this.activeTabIndex > 0) {
      this.dataShare.setWizardRightClick({ 'currentIndex': this.activeTabIndex, 'nextIndex': this.activeTabIndex - 1 });
      this.activeTabIndex = this.activeTabIndex - 1;
    } else if (val === 'r' && this.activeTabIndex < this.wizardTabs.length) {
      this.dataShare.setWizardRightClick({ 'currentIndex': this.activeTabIndex, 'nextIndex': this.activeTabIndex + 1 });
      this.activeTabIndex = this.activeTabIndex + 1;
    }
    this.activeTab = this.wizardTabs[this.activeTabIndex];
    this.activeTabFormName = this.activeTab['displayName'] ? this.activeTab['displayName'] : this.activeTab['name'];

    if (this.activeTabFormName === 'Targeting') {
      if (this.id) {
        this.service.getTargetingTabLineItemDetails(this.id).subscribe(result => {
          this.dataObj = result.lineItemDetails;
        });
      }
    }
  }

  handleCreateSuccess(data) {
    this.dataObj = data;
    this.confirmModalCloseFunc();
  }

  confirmModalCloseFunc() {
    this.wizardService.setEditModesTabVisited(new Array(this.wizardTabs.length).fill(false));

    if (Object.keys(this.dataObj).length > 0) {
      this.id = this.dataObj['id'];
    }

    this.dataShare.toggleWizardState({ 'open': false, 'id': this.id, 'type': 'lineItemWizard', 'title': 'Line Item', 'createAnother': false, 'customDisplayData': false });

    this.modalService.hide(12);
    this.dataShare.setLoaderState({ loading: false });
    localStorage.removeItem('lineItem');

    if (this.dataObj['createAnother']) {
      if (this.createAnother) {
        this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': this.pageName, 'title': this.wizardTitle, 'createAnother': true, 'customDisplayData': false });
      } else {
        this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': this.pageName, 'title': 'Create Line Item', 'createAnother': true, 'customDisplayData': false });
      }
    }
  }

  resetData() {
    this.wizardTabs = [];
    this.wizardTitle = '';
    this.createAnother = false;

    // Active Tab Fields & Name
    this.activeTab = {};
    this.activeTabIndex = 0;
    this.activeTabFormName = '';
  }

  closeModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard this Line Item?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.mixpanelWidgetEvent(false, 'WizardClosed', this.id ? this.id.toString() : '');
            this.confirmModalCloseFunc();
          }
        }
      ]
    });
  }

  openModal() {
    this.resetData();
    this.dataObj = {};
    this.dataShare.setWizardRightClick({ right: false, index: 0 });
    this.modalService.show(this.wizardModal, { id: 12, class: 'modal-lg m-0', ignoreBackdropClick: true, keyboard: false });
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let type = this.id ? 'Update' : 'Create';
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.wizardEvent('Line Item', type, success, error, id, timeTaken);
  }

  ngOnDestroy() {
    document.querySelector("body").style.overflow = "auto";
    this.wizardStateSubscription.unsubscribe();
  }

  formSubmitted(event: boolean) {
    this.disable = event;
  }
}
