import { Component, Input, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss']
})
export class WizardComponent implements OnInit {
  @Input() name: string;
  @Input() id: string;
  @Input() duplicateData: boolean;
  @Input() isConfigDisabled: boolean;
  @Input() errorMessage: string;
  dataObj = {};
  caption: string;
  wizardTabs = [];
  wizardTitle: string
  activeTab: any;
  activeTabIndex = 0;
  changeTabIndex = 0;
  disable = false;
  submit = 0;
  update = 0;
  tabConfig: any;
  loaded = false;
  formValid = false;
  isProcessing = false;
  targetingCount = 0;
  targetingData: any;
  metaData = [];
  metaDataConfig: any = {
    mode: 'dark'
  };
  preset = 'LineItemTargetingPreset';
  
  // Mixpanel
  activityStartTime = 0;

  constructor(
    private modalService: BsModalService,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService
  ) { }

  ngOnInit(): void {
    document.querySelector("body").style.overflow = "hidden";
    this.getTabs(this.name)
    if (this.id) {
      this.getCaptionDetails();
      this.service.getTargetingTabLineItemDetails(this.id).subscribe(result => {
        this.dataObj = result.lineItemDetails;
      });
    }
    this.activityStartTime = new Date().getTime();
  }

  getCaptionDetails() {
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
    });
  }

  getTabs(pageName: string) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.tabConfig = result[0];
        this.wizardTabs = result[0].tab;
        this.wizardTitle = result[0]['title'];
        this.activeTab = this.wizardTabs[this.activeTabIndex];
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.id) {
      let url = `${this.tabConfig['url']}${this.id}/?show_all_fields=true&depth=1`;
      if (this.tabConfig['meta'] && this.tabConfig['meta']['customGetURL']) {
        url = `${this.tabConfig['meta']['customGetURL']}${this.id}/?show_all_fields=true&depth=1`;
      }
      this.service.getBaseURL(url).subscribe(result => {
        if (this.duplicateData && result && result['name']) {
          result['name'] = result['name'].concat('_copy');
        }
        sessionStorage.setItem("wizard", JSON.stringify(result));
        sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
        this.loaded = true;
      });
    } else {
      sessionStorage.setItem("wizard", JSON.stringify({}));
      sessionStorage.setItem("wizardProcessed", JSON.stringify({}));
      this.loaded = true;
    }
  }

  handleTabChanged(index: number) {
    this.isProcessing = true;
    this.submit++;
    this.changeTabIndex = index;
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
            this.ngOnDestroy();
          }
        }
      ]
    });
  }

  formSubmitted(event: boolean) {
    this.disable = event;
    this.submit++;
  }

  setValidation(status: boolean) {
    this.formValid = status;
    this.isProcessing = false;
  }

  changeTab() {
    this.activeTabIndex = this.changeTabIndex;
    this.activeTab = this.wizardTabs[this.activeTabIndex];
    this.update++;
  }
  
  getDynamicFormName() {
    if (this.activeTab && this.activeTab.hasOwnProperty('meta') && this.activeTab['meta'] && this.activeTab['meta'].hasOwnProperty('formGroup')) {
      return eval(this.activeTab['meta'].formGroup);
    }
    return this.activeTab['formGroup'];
  }

  saveWizardItem(createAnother?: boolean) {

  }

  setSummaryData() {

  }

  get getFormGroup() {
    if (this.tabConfig && this.tabConfig.meta && this.tabConfig.meta.dynamicFormLoading
      && this.activeTab['formGroup'].includes(this.tabConfig.meta.dynamicFormLoading.formGroup)) {
      let dynamicFormLoading = this.tabConfig.meta.dynamicFormLoading;
      if (dynamicFormLoading.storageType && dynamicFormLoading.storageType === "sessionStorage") {
        let storageKey = JSON.parse(sessionStorage.getItem(dynamicFormLoading.storageKey));
        let formGroup = dynamicFormLoading.formGroup + '_' + storageKey[dynamicFormLoading.key].name.toLowerCase() + '_' + dynamicFormLoading.key.toLowerCase();
        this.activeTab['formGroup'] = formGroup.split(' ').join('_');
        return this.getDynamicFormName();
      } else {
        return this.getDynamicFormName();
      }
    } else {
      return this.getDynamicFormName();
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string, id: string) {
    let type = (this.duplicateData ? 'Duplicate' : (this.id ? 'Update' : 'Create'));
    let timeTaken = new Date().getTime() - this.activityStartTime;
    this.mixpanelService.wizardEvent(this.wizardTitle, type, success, error, id, timeTaken);
  }

  ngOnDestroy() {
    this.modalService.hide(12);
    sessionStorage.removeItem('wizard');
    sessionStorage.removeItem('wizardProcessed');
    sessionStorage.removeItem("fieldsProcessed");
    document.querySelector("body").style.overflow = "auto";
  }
}
