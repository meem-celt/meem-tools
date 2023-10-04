import { Component, Input, OnInit, ChangeDetectorRef, ElementRef, ChangeDetectionStrategy, ViewChild, HostListener } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { WizardService } from '../_service/wizard.service';
import { MetaDataAutoPopulateService } from '../_service/metadata-auto-populate.service';
import { debounceTime, pairwise, startWith } from 'rxjs/operators';
import { combineLatest, Subscription, map, Observable, of, catchError, forkJoin, lastValueFrom } from 'rxjs';
import { UtilsService } from 'src/app/_services/utils.service';
import { UntypedFormGroup } from '@angular/forms';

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
  @Input() externalData: any;
  @ViewChild('wizardRef', { read: ElementRef }) public wizardRef: ElementRef<any>;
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
  summaryData: any;
  metaData: any;
  metaDataConfig: any = {
    mode: 'dark'
  };
  showSummary: boolean;
  summaryIcon: string
  summaryTabs: string[] = [];
  summaryCount: number[] = [];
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
  modalSubscription: Subscription;
  targetingType: string;
  disableButton = false;
  reset = 0;
  noTargetingServers: string[] = [];
  formGroup: string;
  errorFields: string[] = [];
  errorFieldLabels: any = {};
  errorCount = 0;
  errorFieldSubscriptions: any = {};
  activeSummaryTab = 0;
  errorSummary: any;
  currentTabFormGroup: UntypedFormGroup;
  tabChangeClicked = false;
  // Mixpanel
  activityStartTime = 0;
  errorResponseAfterSubmit:any;
  buttonAction = '';
  rightScrollEnds = true;
  leftScrollEnds = true;
  checkIfHorizontalScroll = false;
  constructor(
    private modalService: BsModalService,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private wizardService: WizardService,
    private cdr: ChangeDetectorRef,
    private metaDataService: MetaDataAutoPopulateService,
    private utilsService: UtilsService, 
    private el: ElementRef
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
        this.isConfigDisabled = true;
        this.errorMessage = 'You don\'t have permission to edit this ' + this.wizardTitle;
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
        this.targetingType = result[0]?.meta?.type ? result[0]['meta']['type'] : '';
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.tabConfig?.meta?.summary) {
      this.showSummary = true;
      if (this.tabConfig.meta.summary?.targeting) {
        this.preset = '';
        if (this.tabConfig.meta?.preset) {
          this.preset = this.tabConfig.meta.preset;
        } else if (this.metaData?.server?.name && this.noTargetingServers.findIndex((server: string) => server == this.metaData['server']['name']) == -1) {
          this.preset = `targeting_goal_${this.metaData['server']['name']}`;
        }
        if (this.preset) {
          this.summaryTabs = this.errorCount ? ['Targeting', 'Errors'] : ['Targeting'];
          this.summaryCount = this.errorCount ? [this.targetingCount, this.errorCount] : [this.targetingCount];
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
          urls = [{ url: this.tabConfig['meta']['customGetURL'], params: '$id/?depth=1&show_all_fields=true' }];
        } else {
          urls = [{ url: this.tabConfig.url, params: '/$id/?depth=1&show_all_fields=true' }];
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
          if (this.tabConfig?.meta?.isFlipkartConfig) {
            let name = formattedResults['name'].split("_");
            if (name.length > 1) {
              formattedResults['name'] = name.slice(1).join("_");
            }
          } else {
            formattedResults['name'] = 'copy_'.concat(formattedResults['name']);
          }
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
      this.validations = [...this.tabConfig.meta.validations];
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
          this.validations.push(await this.wizardService.formGroupValidation(result, this.getDynamicFormName(i)));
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
    this.tabChangeClicked = true;
    setTimeout(() => { 
      this.disableButton = false;
      this.cdr.detectChanges();
    }, 1000);
    this.isProcessing = true;
    this.changeTabIndex = index;
    if (this.activeTabIndex > index) { //when going to previous tab, no error field validation is required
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
          class: "btn btn-light btn-lg sbh-14 d-color me-2",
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
    if (!this.tabChangeClicked) {
      this.setSummaryData();
      this.cdr.detectChanges();    
      return;
    }
    if (!this.validations[this.activeTabIndex] && this.changeTabIndex > this.activeTabIndex) {
      return;
    }
    if (this.changeTabIndex == this.wizardTabs.length) {
      const invalidTab = this.validations.indexOf(false);
      if (invalidTab > -1) {
        this.activeTabIndex = invalidTab;
        this.activeTab = this.wizardTabs[this.activeTabIndex];
      } else {
        this.saveWizardItem();
      }
    } else {
      this.errorFieldSubscriptions = {};
      this.setSummaryData();
      this.activeTabIndex = this.changeTabIndex;
      this.activeTab = this.wizardTabs[this.activeTabIndex];
    }
    this.formGroup = this.getDynamicFormName();
    this.cdr.detectChanges();
  }
  
  getDynamicFormName(tabIndex?: number) {
    let formGroupTab = this.wizardTabs[tabIndex !== undefined ? tabIndex : this.activeTabIndex];
    if (formGroupTab?.meta?.formGroup) {
      let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
      return eval(formGroupTab.meta.formGroup);
    }
    return formGroupTab['formGroup'];
  }

  removeNonFieldErrors(element) {
    if (element?.['non_field_errors']) {
      element['non_field_errors'] = element['non_field_errors'].filter((el: any) => typeof el == 'object');
      element = Object.assign(element, ...element['non_field_errors']);
      delete element['non_field_errors'];
    }
    return element;
  }

  saveWizardItem() {
    this.isProcessing = true;
    this.dataShare.setLoaderState({ loading: true });
    this.wizardService.submitWizard(this.tabConfig, this.id, this.duplicateData, this.activityStartTime, this.wizardTitle, this.buttonAction, { function: () => { this.createAnotherFunction(); }, ngOnDestroy: () => { this.ngOnDestroy(); } }).then(async result => {
      this.errorFields = [];
      this.errorCount = 0;
      Object.keys(this.errorFieldSubscriptions).forEach(errorField => {
        this.errorFieldSubscriptions[errorField].unsubscribe();
        delete this.errorFieldSubscriptions[errorField];
      });
      this.errorSummary = {};
      if (result === true) {
        this.externalData = JSON.parse(sessionStorage.getItem('wizard'));
        sessionStorage.removeItem('wizardProcessed');
        this.setTargetSummaryData(0);
        this.createAnother = false;
        this.dataShare.setLoaderState({ loading: false });
        this.dataShare.setRateCardJourney({});
        this.cdr.detectChanges();
      } else {
        if(Array.isArray((result)) || result?.['apiStatus']) {
          Array.isArray((result)) ? result.forEach(element => { this.removeNonFieldErrors(element) }) : '';
          this.errorResponseAfterSubmit = result;
        } else if(typeof(result) === 'object') {
          result?.['non_field_errors'] ? this.removeNonFieldErrors(result) : ''
          Object.keys(result).forEach(errorField => {
            if (Array.isArray(result[errorField])) {
              if (result[errorField].length) {
                result[errorField] = result[errorField][0];
              } else {
                delete result[errorField];
              }
            }
            if (typeof result[errorField] != 'string') {
              delete result[errorField];
            }
          });
        }

        this.wizardService.navigateToError(result, this.wizardTabs).then(promiseResult => {
          let errorTabs = promiseResult[0];
          let firstError = promiseResult[1];
          let fields = promiseResult[2];
          this.dataShare.setLoaderState({ loading: false });
          this.errorFields = Object.keys(result);
          this.errorCount = this.errorFields.length;
          if (!this.summaryTabs.includes('Errors')) {
            this.summaryTabs.push('Errors');
          }
          this.summaryCount[this.summaryTabs.findIndex(tab => tab == 'Errors')] = this.errorCount;
          Object.keys(result).forEach(errorField => {
            let labelField = fields.find((field: any) => field.key == errorField && field.label);
            if (labelField) {
              result[labelField.label] = result[errorField];
              delete result[errorField];
            }
            this.errorFieldLabels[errorField] = labelField?.label || errorField;
          });
          if (this.errorCount) {
            this.errorSummary = {
              errors: result
            };
            this.setTargetSummaryData(this.summaryTabs.length - 1);
            errorTabs.forEach((tab: number) => {
              this.validations[tab] = false;
            });
            if (this.activeTabIndex != firstError.tab) {
              this.handleTabChanged(firstError.tab);
            } else {
              this.setErrors(this.currentTabFormGroup, true);
              this.dataShare.setLoaderState({ loading: false });
            }
          }
          this.cdr.detectChanges();
        });
      }
      this.tabChangeClicked = false;
    });
  }

  createAnotherFunction() {
    this.loaded = false;
    this.id = null;
    this.caption = '';
    this.changeTabIndex = 0;
    sessionStorage.setItem('wizard', '{}');
    sessionStorage.removeItem('wizardProcessed');
    sessionStorage.removeItem("lineItem");
    this.populated = false;
    this.errorCount = 0;
    this.summaryTabs = [];
    this.validations = this.tabConfig?.meta?.validations ? [...this.tabConfig.meta.validations] : Array(this.wizardTabs.length).fill(false);
    this.setSummaryData();
    this.loaded = true;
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
    if (this.tabConfig.meta?.summary?.targeting) {
      this.preset = '';
      if (this.tabConfig.meta?.preset) {
        this.preset = this.tabConfig.meta.preset;
      } else if (this.metaData?.server?.name && this.noTargetingServers.findIndex((server: string) => server == this.metaData['server']['name']) == -1) {
        this.preset = `targeting_goal_${this.metaData['server']['name']}`;
      }
      if (this.preset) {
        this.summaryTabs = this.errorCount ? ['Targeting', 'Errors'] : ['Targeting'];
        this.summaryCount = this.errorCount ? [this.targetingCount, this.errorCount] : [this.targetingCount];
      }
    }
    this.setTargetSummaryData(this.activeSummaryTab);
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

  async checkForMetaDataPopulate(change, wizard, wizardProcessed, lookUpKey, isMetaPopulate?) {
    let processedChange = (await this.wizardService.formGroupProcessed(change, this.getDynamicFormName(0))) ?? {};
    wizard = { ...wizard, ...change };
    wizardProcessed = { ...wizardProcessed, ...processedChange };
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
      this.checkForMetaDataPopulate(event.getRawValue(), wizard, wizardProcessed, lookUpKey, false);
    } else {
      this.checkForMetaDataPopulate(event.getRawValue(), wizard, wizardProcessed, lookUpKey, true);
    }
  }

  listenForChange(event: UntypedFormGroup) {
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
                  this.checkForMetaDataPopulate(event.getRawValue(), wizard, wizardProcessed, lookUpKey, true);
                } else {
                  switch (change.length) {
                    case (2):
                      if (change[0] && change[1] && (JSON.stringify(wizard[lookUpKey]) !== JSON.stringify(change[0]) || JSON.stringify(wizard['server']) !== JSON.stringify(change[1]))) {
                        this.checkValueForMetaPopulate(event, change, wizard, wizardProcessed, lookUpKey);
                      } else {
                        if (change[0] === null && change[1]) {
                          this.checkForMetaDataPopulate(event.getRawValue(), wizard, wizardProcessed, lookUpKey, false);
                        }
                      }
                      break;
                    case (1):
                      if (change[0] && (JSON.stringify(wizard[lookUpKey]) !== JSON.stringify(change[0]))) {
                        this.checkValueForMetaPopulate(event, change, wizard, wizardProcessed, lookUpKey);
                      } else {
                        if (change[0] === null) {
                          this.checkForMetaDataPopulate(event.getRawValue(), wizard, wizardProcessed, lookUpKey, false);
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

  listenForDeliveryDetailsChange(event: UntypedFormGroup) {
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

  setErrors(event: UntypedFormGroup, currentPage = false) {
    if (event) {
      this.currentTabFormGroup = event;
      let first = true;
      for (let i = 0; i < this.errorFields.length; i++) {
        let formField = this.currentTabFormGroup.controls[this.errorFields[i]];
        if (formField) {
          if (this.errorFieldSubscriptions[this.errorFields[i]]) {
            this.errorFieldSubscriptions[this.errorFields[i]].unsubscribe();
          }
          setTimeout(() => {
            formField.setErrors({ 'incorrect': true, 'customError': this.errorSummary['errors'][this.errorFieldLabels[this.errorFields[i]]] });
            event.setErrors({ 'incorrect': true, 'customError': this.errorSummary['errors'][this.errorFieldLabels[this.errorFields[i]]] });
          }, currentPage ? 0 : 1500);
          if (first) {
            first = false;
            setTimeout(() => {
              const firstElementWithError = this.el.nativeElement.querySelector('#' + this.errorFields[i] + "_field");
              if (firstElementWithError) {
                firstElementWithError.scrollIntoView({ behavior: "smooth", block: "end" });
              }
              this.cdr.detectChanges();
            }, currentPage ? 250 : 1750);
          }
          this.errorFieldSubscriptions[this.errorFields[i]] = formField.valueChanges.pipe(pairwise()).subscribe(([previousValue, currentValue]) => {
            if (previousValue != currentValue) {
              formField.setErrors(null);
              event.setErrors(null);
              this.errorFieldSubscriptions[this.errorFields[i]].unsubscribe();
              delete this.errorFieldSubscriptions[this.errorFields[i]];
              this.errorFields.splice(i, 1);
            }
          });
        }
      }
    }
  }

  setTargetSummaryData(tab: number) {
    if (this.summaryTabs[tab] == 'Targeting') {
      this.summaryData = { ...this.metaData?.targetingJSON };
    } else {
      this.summaryData = { ...this.errorSummary };
    }
    this.activeSummaryTab = tab;
  }

  setTargetingCount(count: number) {
    if (this.activeSummaryTab == 0 && this.summaryTabs[0] == 'Targeting') {
      this.targetingCount = count;
      this.summaryCount[0] = count;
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
    sessionStorage.removeItem("lineItem");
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

  checkForScroll() {
    if(!this.checkIfHorizontalScroll) {
      this.rightScrollEnds = this.wizardRef && this.wizardRef.nativeElement.scrollWidth > this.wizardRef.nativeElement.offsetWidth ? false : true;
      if(!this.rightScrollEnds) {
        this.checkIfHorizontalScroll = true;
      }
    }
  }

  enableButtonsOnScrollRight() {
    if ((this.wizardRef.nativeElement.offsetWidth + this.wizardRef.nativeElement.scrollLeft) >= (this.wizardRef.nativeElement.scrollWidth)) {
      this.rightScrollEnds = true;
    } else {
      this.leftScrollEnds = false;
    }
  }

  enableButtonsOnScrollLeft() {
    if (this.wizardRef.nativeElement.scrollLeft <= 0) {
      this.leftScrollEnds = true;
    } else {
      if ((this.wizardRef.nativeElement.offsetWidth + this.wizardRef.nativeElement.scrollLeft) < (this.wizardRef.nativeElement.scrollWidth)) {
        this.rightScrollEnds = false;
      }
    }
  }

  scrollTo(position) {
    switch (position) {
      case ('right'):
        this.wizardRef.nativeElement.scrollTo({ left: (this.wizardRef.nativeElement.scrollLeft + 1000), behavior: 'smooth' });
        this.enableButtonsOnScrollRight();
        break;
      case ('left'):
        this.wizardRef.nativeElement.scrollTo({ left: (this.wizardRef.nativeElement.scrollLeft - 1000), behavior: 'smooth' });
        this.enableButtonsOnScrollLeft();
        break;
    }
  }
  
  onScroll(event) {
    if (this.wizardRef.nativeElement.scrollWidth > this.wizardRef.nativeElement.offsetWidth) {
      this.enableButtonsOnScrollRight();
      this.enableButtonsOnScrollLeft();
    }
  }

}
