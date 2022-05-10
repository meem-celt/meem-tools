import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { WizardService } from '../_service/wizard.service';
import { MetaDataAutoPopulateService } from '../_service/metadata-auto-populate.service';
import { debounceTime, startWith } from 'rxjs/operators';
import { combineLatest, Subscription } from 'rxjs';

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
  submit = 0;
  update = 0;
  sessionStorageUpdate = 0;
  tabConfig: any;
  loaded = false;
  isProcessing = false;
  targetingCount = 0;
  targetingData: any;
  metaData = [];
  metaDataConfig: any = {
    mode: 'dark'
  };
  showSummary: boolean;
  summaryIcon: string
  showTargeting: boolean;
  preset: string;
  headerKey: string;
  component: string;
  loaderPosition: number;
  validations: Array<boolean>;
  createAnother = false;
  changeListenerSubscriber: Subscription;
  firstTimeRevenueChangeListener = true;
  initialValue: any;
  populated = false;
  modalSubscription: Subscription;
  wizardRedirectionURL: string;
  targetingType: string;
  
  // Mixpanel
  activityStartTime = 0;

  constructor(
    private modalService: BsModalService,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private wizardService: WizardService,
    private cdr: ChangeDetectorRef,
    private metaDataService: MetaDataAutoPopulateService
  ) { }

  ngOnInit(): void {
    this.modalSubscription = this.dataShare.getPopulateMetadataModal().subscribe(result => {
      if (result['isMetaDataSet']) {
        this.dataShare.closeDialogBox();
        this.populateFromMetadataHandler(result['value']);
      }
    });
    document.querySelector("body").style.overflow = "hidden";
    this.getTabs(this.name);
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
        this.wizardRedirectionURL = result[0].redirectionURL;
        this.targetingType = result[0]?.meta?.type ? result[0]['meta']['type'] : '';
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.tabConfig?.meta) {
      if (this.tabConfig.meta?.summary) {
        this.showSummary = true;
        if (this.tabConfig.meta.summary?.targeting) {
          this.showTargeting = true;
        }
        if (this.tabConfig.meta.summary?.icon) {
          this.summaryIcon = this.tabConfig.meta.summary.icon;
        }
        if (this.tabConfig.meta.summary?.header) {
          this.headerKey = this.tabConfig.meta.summary.header;
        }
        if (this.tabConfig.meta.summary?.component) {
          this.component = this.tabConfig.meta.summary.component;
        }
      }
      if (this.tabConfig.meta?.preset) {
        this.preset = this.tabConfig.meta.preset;
      }
    }
    this.loaderPosition = this.showSummary ? 40 : 50;
    if (this.id) {
      let url = `${this.tabConfig['url']}${this.id}/?show_all_fields=true&depth=1`;
      if (this.tabConfig['meta'] && this.tabConfig['meta']['customGetURL']) {
        url = `${this.tabConfig['meta']['customGetURL']}${this.id}/?show_all_fields=true&depth=1`;
      }
      this.service.getBaseURL(url).subscribe(result => {
        if (this.duplicateData && result && result['name']) {
          result['name'] = result['name'].concat('_copy');
        }
        this.updateData(result);
      });
      // this.getCaptionDetails();
    } else {
      this.updateData({});
    }
  }

  updateData(result: any) {
    sessionStorage.setItem("wizard", JSON.stringify(result));
    sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
    this.validations = Array(this.wizardTabs.length).fill(!!this.id);
    this.setSummaryData();
    this.loaded = true;
    // this.cdr.detectChanges();
    this.initialValue = this.metaDataService.initializeMetadataHandler(this.initialValue, this.activeTab, this.populated, this.id);
  }

  handleTabChanged(index: number) {
    this.isProcessing = true;
    this.changeTabIndex = index;
    this.submit++;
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

  setValidation(status: boolean) {
    if (this.validations[this.activeTabIndex] !== status) {
      this.validations[this.activeTabIndex] = status;
      // this.cdr.detectChanges();
    }
    this.isProcessing = false;
  }

  changeTab() {
    if (this.changeTabIndex == this.wizardTabs.length) {
      this.saveWizardItem();
    } else {
      this.setSummaryData();
      this.activeTabIndex = this.changeTabIndex;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
    }
  }
  
  getDynamicFormName() {
    if (this.activeTab?.meta?.formGroup) {
      let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
      return eval(this.activeTab.meta.formGroup);
    }
    return this.activeTab['formGroup'];
  }

  saveWizardItem() {
    this.isProcessing = true;
    this.dataShare.setLoaderState({ loading: true });
    this.wizardService.submitWizard(this.tabConfig, this.id, this.duplicateData, this.activityStartTime, this.wizardTitle, this.wizardRedirectionURL, (this.createAnother ? { 'key': this.name, 'type': 'lineItemWizard' } : null), { function: () => { this.createAnotherFunction(); }, ngOnDestroy: () => { this.ngOnDestroy(); } });
    this.createAnother = false;
    this.dataShare.setRateCardJourney({});
  }

  createAnotherFunction() {
    this.loaded = false;
    this.id = null;
    this.changeTabIndex = 0;
    sessionStorage.removeItem('wizard');
    sessionStorage.removeItem('wizardProcessed');
    sessionStorage.removeItem("fieldsProcessed");
    sessionStorage.removeItem("lineItem");
    sessionStorage.removeItem("fixedValue");
    this.populated = false;
    this.updateData({});
    this.changeTab();
  }

  setSummaryData() {
    this.metaData = JSON.parse(sessionStorage.getItem('wizard'));
    this.setTargetingData();
  }

  setTargetingData() {
    let data = JSON.parse(sessionStorage.getItem('wizard'));
    if (data?.targetingJSON) {
      this.targetingData = data['targetingJSON'];
    }
  }

  populateFromMetadataHandler(value) {
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    const lookUpKey = this.activeTab && this.activeTab.meta ? this.activeTab.meta['populateMetadataModal']['key'] : '';
    if (wizard && Object.keys(wizard).length > 0 && this.activeTab && this.activeTab.meta) {
      switch (value['key']) {
        case 'lineItem':
        case lookUpKey:
          this.initialValue = wizard && wizard[this.activeTab.meta['populateMetadataModal']['key']] ? wizard[this.activeTab.meta['populateMetadataModal']['key']]['id'] : null;
          this.setSummaryData();
          this.checkMetadataValueChange();
          this.sessionStorageUpdate++;
          this.handleTabChanged(0);
          break;
        default:
          this.initialValue = wizard ? wizard[this.activeTab.meta['populateMetadataModal']['key']]['id'] : '';
          this.setSummaryData();
          this.sessionStorageUpdate++;
          break;
      }
    }
  }

  checkMetadataValueChange() {
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    if (this.activeTab && this.activeTab.hasOwnProperty("meta") && this.activeTab.meta && this.activeTab.meta.hasOwnProperty("populateMetadataModal")) {
      if (this.initialValue === (wizard[this.activeTab.meta['populateMetadataModal']['key']] && wizard[this.activeTab.meta['populateMetadataModal']['key']]['id'])) {
        this.populated = true;
      } else if (this.initialValue === (wizard[this.activeTab.meta['populateMetadataModal']['key']] && wizard[this.activeTab.meta['populateMetadataModal']['key']])) {
        this.populated = true;
      } else {
        this.populated = false;
      }
    }
  }

  checkForMetaDataPopulate(change, wizard, wizardProcessed, lookUpKey, isMetaPopulate?) {
    wizard = { ...wizard, ...change };
    wizardProcessed = { ...wizardProcessed, ...change };
    sessionStorage.setItem("wizard", JSON.stringify(wizard));
    sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
    if (isMetaPopulate) {
      if(change[lookUpKey]) {
        this.metaDataService.getPopulateMetadataModal({ 'isOpened': isMetaPopulate, 'id': change[lookUpKey]['id'], 'key': this.activeTab.meta['populateMetadataModal']['key'], 'meta': this.activeTab.meta, 'lookUpKey': lookUpKey });
      }
    } else {
      this.metaDataService.getPopulateMetadataModal({ 'isOpened': isMetaPopulate, 'key': this.activeTab.meta['populateMetadataModal']['key'], 'meta': this.activeTab.meta, 'lookUpKey': lookUpKey });
    }
  }

  checkValueForMetaPopulate(event, change, wizard, wizardProcessed, lookUpKey) {
    if (this.id && !this.duplicateData && wizard[lookUpKey] && change[0]['id'] === wizard[lookUpKey].id) {
      event.value[lookUpKey] = null;
      this.checkForMetaDataPopulate(event.value, wizard, wizardProcessed, lookUpKey, false);
    } else {
      this.checkForMetaDataPopulate(event.value, wizard, wizardProcessed, lookUpKey, true);
    }
  }

  listenForChange(event: any) {
    if (this.activeTab && this.activeTab.meta && this.activeTab.meta['populateMetadataModal']) {
      const lookUpKeys = this.activeTab.meta['populateMetadataModal']['lookUpKeys'];
      const lookUpKey = this.activeTab.meta['populateMetadataModal']['key'];
      let isListnerFormValid = true;
      if (lookUpKeys && lookUpKeys.length > 0) {
        let lookUpkeysChangeListner = [];
        lookUpkeysChangeListner = lookUpKeys.map(el => {
          if (el && event && event.controls && event.controls[el]) {
            if (event.controls[el].value) {
              return event.controls[el].valueChanges.pipe(startWith(event.controls[el].value));
            }
            return event.controls[el].valueChanges.pipe(startWith(""));
          }
        });
        lookUpKeys.some(el => {
          if (el && event && event.controls && !event.controls.hasOwnProperty(el)) {
            isListnerFormValid = false;
            return isListnerFormValid;
          }
        });
        if (event && isListnerFormValid) {
          // Subscribe to form changes to set rates.
          this.changeListenerSubscriber = combineLatest(lookUpkeysChangeListner)
            .pipe(debounceTime(500))
            .subscribe((change) => {
              if (change.some(el => el === "" || el === null || el === undefined)) {
                return; 
              }
              let wizard = JSON.parse(sessionStorage.getItem("wizard"));
              let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));
              if (wizard) {
                if (Object.keys(wizard).length === 0) {
                  this.checkForMetaDataPopulate(event.value, wizard, wizardProcessed, lookUpKey, true);
                } else {
                  switch (change.length) {
                    case (2):
                      if (change[0] && change[1] && (JSON.stringify(wizard[lookUpKey]) !== JSON.stringify(change[0]) || JSON.stringify(wizard['server']) !== JSON.stringify(change[1]))) {
                        this.checkValueForMetaPopulate(event, change, wizard, wizardProcessed, lookUpKey);
                      } else {
                        if (change[0] === null && change[1]) {
                          this.checkForMetaDataPopulate(event.value, wizard, wizardProcessed, lookUpKey, false);
                        }
                      }
                      break;
                    case (1):
                      if (change[0] && (JSON.stringify(wizard[lookUpKey]) !== JSON.stringify(change[0]))) {
                        this.checkValueForMetaPopulate(event, change, wizard, wizardProcessed, lookUpKey);
                      } else {
                        if (change[0] === null) {
                          this.checkForMetaDataPopulate(event.value, wizard, wizardProcessed, lookUpKey, false);
                        }
                      }
                      break;
                  }
                }
              }
            });
        }
      }
    }
  }

  listenForDeliveryDetailsChange(event) {
    setTimeout(() => {
      if (this.activeTab && this.activeTab.meta && this.activeTab.meta['setcampaignAdTargetDefaults']) {
        this.firstTimeRevenueChangeListener = false;
        const meta = this.activeTab.meta['setcampaignAdTargetDefaults'];
        this.metaDataService.setcampaignAdTargetDefaults(event, meta, this.id ? true : false);
        setTimeout(() => {
          this.sessionStorageUpdate += 1;
        }, 500);
      }
    }, this.firstTimeRevenueChangeListener && !this.id ? 0 : 1000);
  }

  get getFormGroup() {
    if (this.tabConfig?.meta?.dynamicFormLoading && this.activeTab['formGroup'].includes(this.tabConfig.meta.dynamicFormLoading.formGroup)) {
      let dynamicFormLoading = this.tabConfig.meta.dynamicFormLoading;
      if (dynamicFormLoading.storageType && dynamicFormLoading.storageType === "sessionStorage") {
        let storageKey = JSON.parse(sessionStorage.getItem(dynamicFormLoading.storageKey));
        let formGroup = dynamicFormLoading.formGroup + '_' + storageKey[dynamicFormLoading.key].name.toLowerCase() + '_' + dynamicFormLoading.key.toLowerCase();
        this.activeTab['formGroup'] = formGroup.split(' ').join('_');
      }
    }
    
    return this.getDynamicFormName();
  }

  get header() {
    if (this.showSummary && this.headerKey && sessionStorage.getItem('wizard')) {
      let data = sessionStorage.getItem('wizard');
      return data[this.headerKey] ? data[this.headerKey] : '';
    } else {
      return '';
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
    sessionStorage.removeItem("lineItem");
    sessionStorage.removeItem("fixedValue");
    this.populated = false;
    document.querySelector("body").style.overflow = "auto";
    if (this.changeListenerSubscriber) { 
      this.changeListenerSubscriber.unsubscribe(); 
    }
    if (this.modalSubscription) { 
      this.modalSubscription.unsubscribe(); 
    }
  }
}
