import { Component, Input, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { WizardService } from '../_service/wizard.service';
import { MetaDataAutoPopulateService } from '../_service/metadata-auto-populate.service';
import { debounceTime, startWith } from 'rxjs/operators';
import { combineLatest, Subscription, map, Observable, of, catchError, forkJoin } from 'rxjs';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WizardComponent implements OnInit {
  @Input() name: string;
  @Input() id: string;
  @Input() duplicateData: boolean;
  @Input() isConfigDisabled: boolean;
  @Input() errorMessage: string;
  dataObj = {};
  caption = '';
  captionIcon: string;
  wizardTabs = [];
  wizardTitle: string
  activeTab: any;
  activeTabIndex = 0;
  changeTabIndex = 0;
  submit = 0;
  submitWithoutErrorField = 0;
  update = 0;
  sessionStorageUpdate = 0;
  tabConfig: any;
  loaded = false;
  isProcessing = false;
  targetingCount = 0;
  targetingData: any;
  metaData: any;
  metaDataConfig: any = {
    mode: 'dark'
  };
  showSummary: boolean;
  summaryIcon: string
  showTargeting: boolean;
  preset: string;
  headerKey: string;
  header: string;
  component: string;
  loaderPosition: number;
  validations: Array<boolean>;
  createAnother = false;
  changeListenerSubscriber: Subscription;
  firstTimeRevenueChangeListener = true;
  initialValue: any;
  populated = false;
  dynamicError: Boolean = false;
  modalSubscription: Subscription;
  wizardRedirectionURL: string;
  targetingType: string;
  disableButton = false;
  reset = 0;
  formGroup: string;
  errorFields: string[] = [];
  noTargetingServers: any;
  
  // Mixpanel
  activityStartTime = 0;

  constructor(
    private modalService: BsModalService,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private wizardService: WizardService,
    private cdr: ChangeDetectorRef,
    private metaDataService: MetaDataAutoPopulateService,
    private utilsService: UtilsService
  ) { }

  async ngOnInit(): Promise<void> {
    this.modalSubscription = this.dataShare.getPopulateMetadataModal().subscribe(result => {
      if (result['isMetaDataSet']) {
        this.dataShare.closeDialogBox();
        this.populateFromMetadataHandler(result['value']);
      }
    });
    document.querySelector("body").className = 'overflow-y-hidden';
    this.getTabs(this.name);
    this.activityStartTime = new Date().getTime();
    this.dataShare.getPermission().subscribe(permission => {
      if (permission == 'view') {
        this.isConfigDisabled = this.dynamicError = true;
        this.errorMessage = "you don't have permission to edit this";
      }
    });
    this.noTargetingServers = await this.utilsService.getNoTargetingServers();
  }

  getCaptionDetails() {
    this.captionIcon = this.tabConfig.meta.caption.icon;
    let url = this.tabConfig.meta.caption.url;
    this.service.getBaseURL(url + this.id).subscribe(results => {
      if (results?.results?.length) {
        let result = results.results[0];
        this.tabConfig.meta.caption.keys.forEach((key: string) => {
          let value = this.utilsService.getValueFromInfiniteDepth(key, result);
          if (value) {
            this.caption += ` | ${this.utilsService.getValueFromInfiniteDepth(key, result)}`;
          }
        });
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
        this.formGroup = this.getDynamicFormName();
        this.wizardRedirectionURL = result[0].redirectionURL;
        this.targetingType = result[0]?.meta?.type ? result[0]['meta']['type'] : '';
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.tabConfig?.meta?.summary) {
      this.showSummary = true;
      if (this.tabConfig.meta.summary?.targeting) {
        this.showTargeting = true;
        this.preset = '';
        if (this.tabConfig.meta?.preset) {
          this.preset = this.tabConfig.meta.preset;
        } else if (this.metaData?.server?.name && this.noTargetingServers.findIndex((server: string) => server == this.metaData['server']['name']) == -1) {
          this.preset = `targeting_goal_${this.metaData['server']['name']}`;
        }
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
    this.loaderPosition = this.showSummary ? 40 : 50;
    if (this.id) {
      let apiArray: Observable<any>[] = [];
      let urls: any[];
      if (this.tabConfig?.url) {
        if (this.tabConfig['meta'] && this.tabConfig['meta']['customGetURL']) {
          urls = [{ url: this.tabConfig['meta']['customGetURL'], params: '$id/?depth=1' }];
        } else {
          urls = [{ url: this.tabConfig.url, params: '/$id/?depth=1' }];
        }
      } else {
        urls = this.tabConfig?.meta?.api_urls;
      }
      urls.forEach(ele => {
        apiArray.push(this.service.getBaseURL((ele.url + ele.params).replace('$id', this.id)).pipe(catchError(() => of({}))));
      });
      forkJoin(apiArray).subscribe(results => {
        let formattedResults = Object.assign({}, ...results.map((result, index) => result?.results ? { [urls[index]['key']]: result.results } : result));
        if (this.duplicateData && formattedResults?.name) {
          formattedResults['name'] = 'copy_'.concat(formattedResults['name']);
        }
        this.updateData(formattedResults);
      });
      if (this.tabConfig.meta?.caption) {
        this.getCaptionDetails();
      }
    } else {
      this.updateData({});
    }
  }

  async updateData(result: any) {
    sessionStorage.setItem("wizard", JSON.stringify(result));
    if (this.tabConfig?.meta?.validations && (!this.id || this.duplicateData)) {
      this.validations = this.tabConfig.meta.validations;
    } else if (this.id && !this.duplicateData) {
      this.validations = [];
      for (let i = 0; i < this.wizardTabs.length; i++) {
        if (this.wizardTabs[i].controlType == 'targetingComponent') {
          let preset = '';
          if (this.wizardTabs[i]?.meta?.preset) {
            preset = this.wizardTabs[i].meta.preset;
          } else if (this.wizardTabs[i]?.meta?.targetingType) {
            preset = this.wizardTabs[i].meta.targetingType;
          } else {
            if (this.noTargetingServers.findIndex((server: string) => server == result['server']['name']) > -1) {
              this.validations.push(true);
              continue;
            } else {
              preset = `targeting_goal_${result['server']['name']}`;
            }
          }
          this.validations.push(await this.wizardService.targetingValidation(result, preset));
        } else {
          this.validations.push(await this.wizardService.formGroupValidation(result, this.getDynamicFormName()));
        }
      }
    } else {
      this.validations = Array(this.wizardTabs.length).fill(false);
    }
    this.setSummaryData();
    this.loaded = true;
    this.cdr.detectChanges();
    this.initialValue = this.metaDataService.initializeMetadataHandler(this.initialValue, this.activeTab, this.populated, this.id);
  }

  handleTabChanged(index: number) {
    setTimeout(() => { this.disableButton = false }, 2000);
    this.isProcessing = true;
    this.changeTabIndex = index;
    if(this.activeTabIndex > index) { //when going to previous tab, no error field validation is required
      this.submitWithoutErrorField++;
    } else {
      this.submit++;
    }
  }

  closeModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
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
    }
    this.isProcessing = false;
  }

  changeTab() {
    if (this.changeTabIndex == this.wizardTabs.length) {
      const invalidTab = this.validations.indexOf(false);
      if(invalidTab > -1) {
        this.activeTabIndex = invalidTab;
        this.activeTab = this.wizardTabs[this.activeTabIndex];
      } else {
        this.saveWizardItem();
      }
    } else {
      this.setSummaryData();
      this.activeTabIndex = this.changeTabIndex;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
    }
    this.formGroup = this.getDynamicFormName();
    this.cdr.detectChanges();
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
    this.wizardService.submitWizard(this.tabConfig, this.id, this.duplicateData, this.activityStartTime, this.wizardTitle, this.wizardRedirectionURL, this.createAnother, { function: () => { this.createAnotherFunction(); }, ngOnDestroy: () => { this.ngOnDestroy(); } }).then(async result => {
      if (result === true) {
        this.createAnother = false;
        this.dataShare.setRateCardJourney({});
      } else {
        // this.wizardService.navigateToError(result, this.wizardTabs).then(errorTab => {
          this.dataShare.setLoaderState({ loading: false });
        //   this.errorFields = result['non-field-errors'];
        //   if (errorTab !== -1 && this.activeTabIndex != errorTab) {
        //     this.handleTabChanged(errorTab);
        //   }
        // });
      }
      this.cdr.detectChanges();
    });
  }

  createAnotherFunction() {
    this.loaded = false;
    this.id = null;
    this.caption = '';
    this.changeTabIndex = 0;
    sessionStorage.removeItem('wizard');
    sessionStorage.removeItem('wizardProcessed');
    sessionStorage.removeItem("lineItem");
    sessionStorage.removeItem("fixedValue");
    this.populated = false;
    this.updateData({});
    if (this.activeTabIndex == 0) {
      this.reset++;
    } else {
      this.changeTab();
    }
  }

  setSummaryData() {
    this.metaData = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.showSummary && this.headerKey && this.metaData && this.metaData[this.headerKey]) {
      this.header = this.metaData[this.headerKey];
    } else {
      this.header = '';
    }
    if (this.showTargeting) {
      this.preset = '';
      if (this.tabConfig.meta?.preset) {
        this.preset = this.tabConfig.meta.preset;
      } else if (this.metaData?.server?.name && this.noTargetingServers.findIndex((server: string) => server == this.metaData['server']['name']) == -1) {
        this.preset = `targeting_goal_${this.metaData['server']['name']}`;
      }
    }
    this.targetingData = this.metaData?.targetingJSON;
  }

  populateFromMetadataHandler(value: any) {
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
          break;
        default:
          this.initialValue = wizard ? wizard[this.activeTab.meta['populateMetadataModal']['key']]['id'] : '';
          this.setSummaryData();
          this.sessionStorageUpdate++;
          break;
      }
    }
    this.cdr.detectChanges();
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
      if (lookUpKeys?.length) {
      let lookUpkeysChangeListner: Observable<any>[] = [];
      lookUpKeys.forEach((field: string) => {
        if (field && event.controls?.[field]) {
          if (event.controls[field].value) {
            lookUpkeysChangeListner.push(event.controls[field].valueChanges.pipe(startWith(event.controls[field].value)));
          } else {
            lookUpkeysChangeListner.push(event.controls[field].valueChanges.pipe(startWith("")));
          }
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
            .pipe(debounceTime(500), map((result: any[]) => result))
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
          this.cdr.detectChanges();
        }, 500);
      }
    }, this.firstTimeRevenueChangeListener && !this.id ? 0 : 1000);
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
    sessionStorage.removeItem("lineItem");
    sessionStorage.removeItem("fixedValue");
    this.dataShare.setRateCardJourney({});
    this.populated = false;
    document.querySelector("body").className = 'overflow-y-auto';
    if (this.changeListenerSubscriber) { 
      this.changeListenerSubscriber.unsubscribe(); 
    }
    if (this.modalSubscription) { 
      this.modalSubscription.unsubscribe(); 
    }
  }
}
