import { Input } from '@angular/core';
import { HostListener } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MetaDataAutoPopulateService } from '../single-entity-service/metadata-auto-populate.service';
import { debounceTime, startWith } from 'rxjs/operators';
import { combineLatest, Subscription } from 'rxjs';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Utility } from 'src/app/_helper/utils';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-wizard-main',
  templateUrl: './wizard-main.component.html',
  styleUrls: ['./wizard-main.component.scss'],
  host: {
    class: 'h-100'
  }
})
export class WizardMainComponent implements OnInit {
  @Input() name: string;
  @Input() id;
  @Input() duplicateData;
  @Input() isConfigDisabled: Boolean;
  @Input() errorMessage;

  wizardTitle: string;
  wizardTabs: any;
  initialValue: any;
  wizardRedirectionURL: string;
  displayData = {};
  activeWizardTab: any;
  server: string = '';
  activeTabIndex: number = 0;
  jump: number = 0;
  caption: string = "Enter Details";
  submit = 0;
  loaded = false;
  title = "";
  isFormValid = false;
  populated = false;
  dynamicError: Boolean = false;
  wizardData: any;
  dataTableHeight: string;
  targetingType: string;
  tabChangeFlag = true;
  changeTabFlag = 0;
  sessionStorageUpdate = 0;
  modalSubscription;
  responseFromApi;
  navigationId;
  apiCount = 0;
  changeListnerSubscriber: Subscription;
  
  // Mixpanel
  activityStartTime = 0;
  firstTimeRevenueChangeListener = true;

  constructor(private modalService: BsModalService,
    private router: Router,
    private service: ApiService,
    private utilService: UtilsService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private fieldCS: FieldControlService,
    private wizardService: MetaDataAutoPopulateService) {
    document.querySelector("body").style.overflow = "hidden";
    this.modalSubscription = this.dataShare.getPopulateMetadataModal().subscribe(result => {
      if (result['isMetaDataSet']) {
        this.dataShare.closeDialogBox();
        this.populateFromMetadataHandler(result['value']);
      }
    });
  }

  ngOnInit(): void {
    this.getTabs(this.name);
    this.dataShare.setReloadtargeting(false);
    this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
    this.activityStartTime = new Date().getTime();
    this.dataShare.getPermission().subscribe(permission => {
      if (permission == 'view') {
        this.isConfigDisabled = this.dynamicError = true;
        this.errorMessage = "you don't have permission to edit this";
      }
    });
  }

  openModal() {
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
            this.dataShare.setReloadtargeting(true);
            this.mixpanelWidgetEvent(false, 'WizardClosed', this.id ? this.id.toString() : '');
            this.ngOnDestroy();
          }
        }
      ]
    });
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardData = result[0];
        this.wizardTitle = result[0]['title'];
        this.wizardTabs = result[0].tab;
        this.wizardRedirectionURL = result[0].redirectionURL;
        this.targetingType = result[0]['meta'] && result[0]['meta']['type'] ? result[0]['meta']['type'] : ''
        this.changeTab(true);
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.id) {
      if (this.wizardData['meta'] && this.wizardData['meta']['customGetURL']) {
        this.service.getBaseURL(`${this.wizardData['meta']['customGetURL']}${this.id}/?show_all_fields=true&depth=1`).subscribe(result => {
          if (this.duplicateData && result && result['name']) {
            result['name'] = this.fieldCS.duplicateEntityName(result['name']);
          }
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
          this.sessionStorageUpdate += 1;
        })
      } else {
        this.service.getBaseURL(`${this.wizardData['url']}${this.id}/?show_all_fields=true&depth=1`).subscribe(result => {
          if (this.duplicateData && result && result['name']) {
            result['name'] = this.fieldCS.duplicateEntityName(result['name']);
          }
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
          this.sessionStorageUpdate += 1;
        })
      }
      if (this.duplicateData) {
        this.id = null;
      }
    } else {
      sessionStorage.setItem("wizard", JSON.stringify({}));
      sessionStorage.setItem("wizardProcessed", JSON.stringify({}));
      this.sessionStorageUpdate += 1;
    }
    this.updateDisplayData();
    setTimeout(() => {
      this.loaded = true;
      this.initialValue = this.wizardService.initializeMetadataHandler(this.initialValue, this.activeWizardTab, this.populated, this.id);
    }, 1000);
  }

  handleTabChanged(jump) {
    this.changeTabFlag = jump;
    this.submit += 1;
    this.jump += jump;
    setTimeout(() => {
      this.changeTabFlag = 0;
    }, 1500);
  }



  populateFromMetadataHandler(value) {
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    const lookUpKey = this.activeWizardTab && this.activeWizardTab.meta ? this.activeWizardTab.meta['populateMetadataModal']['key'] : '';
    if (wizard && Object.keys(wizard).length > 0 && this.activeWizardTab && this.activeWizardTab.meta) {
      switch (value['key']) {
        case 'lineItem':
        case lookUpKey:
          // move tabs
          this.initialValue = wizard && wizard[this.activeWizardTab.meta['populateMetadataModal']['key']] ? wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id'] : null;
          this.updateDisplayData();
          this.checkMetadataValueChange();
          this.changeTab(true);
          this.jump = this.jump - 1;
          this.handleTabChanged(1);
          break;
        default:
          this.initialValue = wizard ? wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id'] : '';
          this.updateDisplayData();
          this.jump = this.jump - 1;
          break;
      }
    }
  }

  checkMetadataValueChange() {
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("populateMetadataModal")) {
      if (this.initialValue === (wizard[this.activeWizardTab.meta['populateMetadataModal']['key']] && wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id'])) {
        this.populated = true;
      } else if (this.initialValue === (wizard[this.activeWizardTab.meta['populateMetadataModal']['key']] && wizard[this.activeWizardTab.meta['populateMetadataModal']['key']])) {
        this.populated = true;
      } else {
        this.populated = false;
      }
    }
  }

  changeTab($event) {
    if (this.wizardTabs) {
      if (this.wizardTabs && this.activeTabIndex === (this.wizardTabs.length - 1) && this.changeTabFlag === 1) {
        this.jump -= 1;
        this.submitWizard();
      } else {
        this.tabChangeFlag = false;
        this.loaded = false;
        this.changeTabFlag = 0;
        this.activeTabIndex = this.jump;
        this.activeWizardTab = this.wizardTabs[this.activeTabIndex];
        if (this.id) {
          this.initialValue = this.wizardService.initializeMetadataHandler(this.initialValue, this.activeWizardTab, this.populated, this.id);
        } else {
          if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("populateMetadataModal")) {
            this.initialValue = '';
          }
        }
        if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("title")) {
          this.title = this.activeWizardTab.meta['title'];
        } else {
          this.title = null;
        }

        setTimeout(() => {
          this.tabChangeFlag = true;
          this.loaded = true;
        });
      }
      this.updateDisplayData();
    }
  }

  updateDisplayData() {
    this.displayData = JSON.parse(sessionStorage.getItem('wizard'));
  }

  getDynamicFormName() {
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta') && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty('formGroup')) {
      return eval(this.activeWizardTab.meta.formGroup);
    }
    return this.activeWizardTab.formGroup;
  }

  get getFormGroup() {
    if (this.wizardData && this.wizardData.meta && this.wizardData.meta.dynamicFormLoading
      && this.activeWizardTab.formGroup.includes(this.wizardData.meta.dynamicFormLoading.formGroup)) {
      let dynamicFormLoading = this.wizardData.meta.dynamicFormLoading;
      if (dynamicFormLoading.storageType && dynamicFormLoading.storageType === "sessionStorage") {
        let storageKey = JSON.parse(sessionStorage.getItem(dynamicFormLoading.storageKey));
        let formGroup = dynamicFormLoading.formGroup + '_' + storageKey[dynamicFormLoading.key].name.toLowerCase() + '_' + dynamicFormLoading.key.toLowerCase();
        this.activeWizardTab.formGroup = formGroup.split(' ').join('_');
        return this.getDynamicFormName();
      } else {
        return this.getDynamicFormName();
      }
    } else {
      return this.getDynamicFormName();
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

  overrideSubmitURL(event) {
    if (this.wizardData && this.wizardData.hasOwnProperty('url')) {
      this.wizardData['url'] = event;
    }
  }

  changeParamForSubmit(formData) {
    if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['changeParamForSubmit']) {
      this.wizardData['meta']['changeParamForSubmit'].forEach(el => {
        if (el['matches']) {
          let id;
          if (typeof formData[el['matches']['key']] === 'object') {
            id = formData[el['matches']['key']]['id']
          } else {
            id = formData[el['matches']['key']]
          }
          if (el['matches']['value'] === id) {
            if (el['value']) {
              formData[el['value']] = formData[el['key']]
              delete formData[el['key']];
            } else {
              delete formData[el['key']];
            }
          }
        } else {
          formData[el['value']] = formData[el['key']]
          delete formData[el['key']];
        }
      });
    }
  }

  setKeysBasedOnAPIResponse(response, postUrlObj) {
    if (response && postUrlObj['setKeyFromResponse'] && postUrlObj['setResponseKey']) {
      this.responseFromApi = response[postUrlObj['setResponseKey']];
    }
    if (response && postUrlObj['setNavigation'] && postUrlObj['setNavigationKey']) {
      this.navigationId = response[postUrlObj['setNavigationKey']];
    }
  }

  toNavigate(customPostUrlLength, isError, metaDataURL) {
    let activeUrl, urlId;
    [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);

    if (this.apiCount === customPostUrlLength) {
      let successMessage, errorMessage;
      if (this.id && !this.duplicateData) {
        if (metaDataURL) {
          successMessage = metaDataURL.hasOwnProperty('successMessage') ? metaDataURL['successMessage'].replace('created', 'updated') : `${this.wizardTitle} updated successfully`;
          errorMessage = metaDataURL.hasOwnProperty('errorMessage') ? metaDataURL['errorMessage'].replace('created', 'updated') : `${this.wizardTitle} could not be updated`;
        } else {
          successMessage = `${this.wizardTitle} updated successfully`;
          errorMessage = `${this.wizardTitle} could not be updated`;
        }
        this.redirectToNewlyCreated(successMessage, errorMessage, isError);
      } else if (this.duplicateData) {
        if (metaDataURL) {
          successMessage = metaDataURL.hasOwnProperty('successMessage') ? metaDataURL['successMessage'].replace('created', 'duplicated') : `${this.wizardTitle} duplicated successfully`;
          errorMessage = metaDataURL.hasOwnProperty('errorMessage') ? metaDataURL['errorMessage'].replace('created', 'duplicated') : `${this.wizardTitle} could not be duplicated`;
        } else {
          successMessage = `${this.wizardTitle} duplicated successfully`;
          errorMessage = `${this.wizardTitle} could not be duplicated`;
        }
        if (activeUrl.includes('leadDetail') || activeUrl.includes('lineItemDetail')|| activeUrl.includes('revenueDrilldown') || activeUrl === '/core') {
          this.apiCount = 0;
          this.dataShare.setLoaderState({ loading: false });
          this.ngOnDestroy();
          setTimeout(() => {
            this.dataShare.toggleReloadDatatable(true);
            (!isError) ? this.utilService.setToast(successMessage, 'success') : this.utilService.setToast(errorMessage, 'error');
          }, 500);
        } else {
          this.redirectToNewlyCreated(successMessage, errorMessage, isError);
        }
      } else {
        if (metaDataURL) {
          successMessage = metaDataURL.hasOwnProperty('successMessage') ? metaDataURL['successMessage'] : `${this.wizardTitle} created successfully`;
          errorMessage = metaDataURL.hasOwnProperty('errorMessage') ? metaDataURL['errorMessage'] : `${this.wizardTitle} could not be created`;
        } else {
          successMessage = `${this.wizardTitle} created successfully`;
          errorMessage = `${this.wizardTitle} could not be created`;
        }
        this.redirectToNewlyCreated(successMessage, errorMessage, isError);
      }
    }
  }

  redirectToNewlyCreated(successMessage, errorMessage, isError) {
    if (this.navigationId && !isError) {
      setTimeout(() => {
        if (this.id) {
          this.dataShare.setReloadtargeting(true);
        }
        this.utilService.setToast(successMessage, 'success');
      }, 500);
      this.apiCount = 0;
      this.dataShare.setLoaderState({ loading: false });
      this.router.navigate([this.wizardRedirectionURL, this.navigationId]);
      this.ngOnDestroy();
    } else {
      this.utilService.setToast(errorMessage, 'error');
      this.apiCount = 0;
      this.dataShare.setLoaderState({ loading: false });
    }
  }

  async createEditWizardData(metaDataURL, submitFormData, customPostUrlLength) {
    let response;
    let isError = false;
    if (metaDataURL) {
      let newSubmitFormData;
      if (metaDataURL['checkToBypassAPI']) {
        const data = JSON.parse(sessionStorage.getItem("wizard"));
        let searchKey = metaDataURL['checkToBypassAPI']['key'];
        let mappedKey = metaDataURL['checkToBypassAPI']['mappedKey'];
        if (searchKey && data[searchKey] && typeof (data[searchKey]) === 'object') {
          if (data[searchKey].hasOwnProperty(mappedKey) && data[searchKey][mappedKey] === metaDataURL['checkToBypassAPI']['value']) {
            isError = false;
            this.toNavigate(customPostUrlLength, isError, metaDataURL);
            return;
          }
        }
      }
      const getKeyFromResponse = metaDataURL['getKeyFromResponse'];
      let excludingKeysFromJSON = metaDataURL['exlcudeKeys'];
      let includingKeysFromJSON = metaDataURL['inlcudeKeys'];
      let isTargetingComponent = metaDataURL['isTargetingComponent'];
      if (excludingKeysFromJSON && Array.isArray(excludingKeysFromJSON)) {
        newSubmitFormData = Object.entries(submitFormData).filter(entery => !excludingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
      }
      if (includingKeysFromJSON && Array.isArray(includingKeysFromJSON)) {
        newSubmitFormData = Object.entries(submitFormData).filter(entery => includingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
        if (isTargetingComponent) {
          newSubmitFormData = newSubmitFormData['targetingJSON'];
        }
      }
      if (!excludingKeysFromJSON && !includingKeysFromJSON) {
        newSubmitFormData = Object.assign({}, submitFormData);
      }
      if (getKeyFromResponse && this.responseFromApi) {
        metaDataURL['url'] = eval(metaDataURL['url']);
      }
      if (newSubmitFormData) {
        if (this.id && !isTargetingComponent && !this.duplicateData) {
          await this.service.putFormDataBaseURL(metaDataURL['url'], this.id, newSubmitFormData).toPromise().then(result => {
            if (result) {
              response = result;
              this.setKeysBasedOnAPIResponse(response, metaDataURL);
              if (this.apiCount == 1) {
                this.mixpanelWidgetEvent(true, 'NA', result.id);
              }
              return response;
            }
          }, (error) => {
            isError = true;
            if (this.apiCount == 1) {
              this.mixpanelWidgetEvent(false, error.toString(), this.id.toString());
            }
            return response;
          });
        } else {
          await this.service.postBaseURL(metaDataURL['url'], newSubmitFormData).toPromise().then(result => {
            if (result) {
              response = result;
              this.setKeysBasedOnAPIResponse(response, metaDataURL);
              if (this.apiCount == 1) {
                this.mixpanelWidgetEvent(true, 'NA', result.id);
              }
              return response;
            }
          }, (error) => {
            isError = true;
            if (this.apiCount == 1) {
              this.mixpanelWidgetEvent(false, error.toString(), '');
            }
            return response;
          });
        }
      }
      this.toNavigate(customPostUrlLength, isError, metaDataURL);
    }
    return response;
  }

  async submitWizard() {
    if (this.wizardData && this.wizardData['url']) {
      this.dataShare.setLoaderState({ loading: true });
      let submitFormData;
      const data = JSON.parse(sessionStorage.getItem('wizardProcessed'));
      let fieldsProcessed = JSON.parse(sessionStorage.getItem("fieldsProcessed"));
      if (this.id && !this.duplicateData) {
        // Pass ID as parameter in body
        submitFormData = { id: parseInt(this.id, 0) };

        fieldsProcessed.push('targetingJSON');
        if (fieldsProcessed && Array.isArray(fieldsProcessed) && fieldsProcessed.length > 0) {
          fieldsProcessed.forEach(key => {
            if (data.hasOwnProperty(key)) {
              submitFormData[key] = data[key];
            }
          });
        }
      } else if(!this.id || (this.id && this.duplicateData)){
        submitFormData = data;
        fieldsProcessed.push('targetingJSON');
        Object.keys(submitFormData).filter(el => { if (!fieldsProcessed.includes(el)) { delete submitFormData[el] } });
      }
      this.changeParamForSubmit(submitFormData);
      if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['api_urls']) {
        let api_urls = this.wizardData['meta']['api_urls'];
        const apiURLSequence = [... new Set(api_urls.map(el => el.orderingSequence))];
        this.apiCount = 0;
        await (apiURLSequence.reduce(async (urlFn, urlCount, index) => {
          await urlFn;
          if (urlCount > 1) {
            let apiOrderingSeqArr = api_urls.filter(el => el && el.orderingSequence && el.orderingSequence === index + 1);
            apiOrderingSeqArr.forEach(element => {
              this.apiCount += 1;
              this.createEditWizardData(element, submitFormData, api_urls.length);
            });
          } else {
            if (urlCount === 1) {
              this.apiCount += 1;
              await this.createEditWizardData(api_urls[0], submitFormData, api_urls.length);
            }
          }
        }, Promise.resolve(0)));
      } else {
        this.apiCount = 1;
        await this.createEditWizardData({ 'url': this.wizardData['url'], 'setNavigation': true, 'setNavigationKey': 'id' }, submitFormData, 1);
      }
    }
  }

  removeKeyValueFromPatchData(putFormData) {
    if (this.wizardData['meta']['params']) {
      this.wizardData['meta']['params'].forEach(param => {
        delete putFormData[param];
      });
    }
    return putFormData;
  }

  onTargetingLoad($event) {
    this.isFormValid = $event;
  }
  @HostListener('contextmenu', ['$event'])
  onRightClick(event) {
    event.preventDefault();
  }

  ngOnDestroy() {
    document.querySelector("body").style.overflow = "auto";
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    sessionStorage.removeItem("wizard");
    sessionStorage.removeItem("wizardProcessed");
    sessionStorage.removeItem("fieldsProcessed");
    sessionStorage.removeItem("lineItem");
    sessionStorage.removeItem("fixedValue");
    this.dataShare.setTabChanged(true);
    this.dataShare.setReloadtargeting(false);
    this.populated = false;
    this.modalService.hide(12);
    if(this.changeListnerSubscriber) { this.changeListnerSubscriber.unsubscribe(); }
    if(this.modalSubscription) { this.modalSubscription.unsubscribe(); }
  }

  checkForMetaDataPopulate(change, wizard, wizardProcessed, lookUpKey, isMetaPopulate?) {
    wizard = { ...wizard, ...change };
    wizardProcessed = { ...wizardProcessed, ...change };
    sessionStorage.setItem("wizard", JSON.stringify(wizard));
    sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
    if (isMetaPopulate) {
      if(change[lookUpKey]) {
        this.wizardService.getPopulateMetadataModal({ 'isOpened': isMetaPopulate, 'id': change[lookUpKey]['id'], 'key': this.activeWizardTab.meta['populateMetadataModal']['key'], 'meta': this.activeWizardTab.meta, 'lookUpKey': lookUpKey });
      }
    } else {
      this.wizardService.getPopulateMetadataModal({ 'isOpened': isMetaPopulate, 'key': this.activeWizardTab.meta['populateMetadataModal']['key'], 'meta': this.activeWizardTab.meta, 'lookUpKey': lookUpKey });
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

  listenForChange(event) {
    if (this.activeWizardTab && this.activeWizardTab.meta && this.activeWizardTab.meta['populateMetadataModal']) {
      const lookUpKeys = this.activeWizardTab.meta['populateMetadataModal']['lookUpKeys'];
      const lookUpKey = this.activeWizardTab.meta['populateMetadataModal']['key'];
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
          this.changeListnerSubscriber = combineLatest(lookUpkeysChangeListner)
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
      if (this.activeWizardTab && this.activeWizardTab.meta && this.activeWizardTab.meta['setcampaignAdTargetDefaults']) {
        this.firstTimeRevenueChangeListener = false;
        const meta = this.activeWizardTab.meta['setcampaignAdTargetDefaults'];
        this.wizardService.setcampaignAdTargetDefaults(event, meta, this.id ? true : false);
        setTimeout(() => {
          this.sessionStorageUpdate += 1;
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
}
