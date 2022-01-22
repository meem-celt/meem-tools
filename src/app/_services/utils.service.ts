import { Injectable } from '@angular/core';
import { ClientNameConventionService } from './clientNameConvention.service';
import { SnackbarService } from '../snackbar/service/snackbar.service';
import { ApiService } from './api.service';
import { Router } from '@angular/router';
import { DataShareService } from './dataShare.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { CreativesModalComponent } from '../shared-module/creatives/creatives-modal/creatives-modal.component';
import { WizardComponent } from '../wizard-module/wizard/wizard.component';
import { BulkWizardComponent } from '../bulk-wizard-module/bulk-wizard/bulk-wizard.component';
import { DOC_UPLOAD, GENERIC_DOC_UPLOAD } from '../shared-module/upload-modal/uploadConstants';
import { PageComponentActionsService } from './pageConfig.service';
import { WizardMainComponent } from '../wizard-single-entity/wizard-main/wizard-main.component';
import { VoiroUtility } from '../_utility/voiro.utility';
import { ErrorHandlingService } from '../errors-handler/errors-handler/service/error-handling.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {
  constructor(private clientNameService: ClientNameConventionService,
    private snackbarService: SnackbarService,
    private service: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private pageConfig: PageComponentActionsService,
    private errorsHandling: ErrorHandlingService
  ) { }

  checkForClientNameConvention() {
    let clientNameConvention = [];
    this.clientNameService.getClientNameConventions().subscribe(result => {
      if (result && Array.isArray(result)) {
        clientNameConvention = result;
      }
    });
    return clientNameConvention;
  }

  setClientNameConvention(name) {
    let conventionName = name;
    this.clientNameService.getClientNameConventions().subscribe(clientNameConventions => {
      if (clientNameConventions && Array.isArray(clientNameConventions)) {
        const index = clientNameConventions.findIndex(el => el.identifiers.toLowerCase() === name.toLowerCase());
        if (index >= 0) {
          conventionName = clientNameConventions[index]['value'].toString();
        }
      }
    });
    return conventionName;
  }

  getPageComponentActions() {
    let pageConfig = [];
    this.pageConfig.getPageComponentActions().subscribe(result => {
      if (result) {
        pageConfig = result;
      }
    });
    return pageConfig;
  }

  getToasterTimeout(msgType) {
    let timeout = 2000;
    let pageComponentActions = this.getPageComponentActions();
    if (pageComponentActions && pageComponentActions.length > 0) {
      if (msgType === 'success') {
        let index = pageComponentActions.findIndex(el => el.name.includes("isSnackbarSuccessTimeout"));
        timeout = index > -1 ? Number(pageComponentActions[index].name.split('=')[1]) : 2000;
      }
      if (msgType === 'error') {
        let index = pageComponentActions.findIndex(el => el.name.includes("isSnackbarErrorTimeout"));
        timeout = index > -1 ? Number(pageComponentActions[index].name.split('=')[1]) : 2000;
      }
    }
    return timeout;
  }

  setToast(msg,msgType) {
    this.snackbarService.add({
      msg: msg,
      action: [
        {
          text: "Close",
          onClick: (snack) => {
            this.snackbarService.remove(snack);
          }
        }],
      timeout: this.getToasterTimeout(msgType)
    });
  }

  clearToast(id?: string) {
    if (id) {
      this.snackbarService.remove(id);
    } else {
      this.snackbarService.clear();
    }
  }

  setErrors(res: any, title?: string) {
    if (res.hasOwnProperty('errors')) {
      if (res['errors'].length > 0) {
        let errors = res.errors;
        errors.forEach(error => {
          let data = {
            "name": error.name,
            "type": error.type,
            "id": error.id,
            "errorsCount": error.errorList.length,
            "lastModified": new Date(),
            "errorDetails": error.errorList,
            "url": this.getDetailPageUrl(error.type, error.id),
            "errorType": 'errors'
          }
          this.errorsHandling.add(data);
        });
      }
    }
    if (res.hasOwnProperty('warnings')) {
      if (res['warnings'].length > 0) {
        let warnings = res.warnings;
        warnings.forEach(warning => {
          let data = {
            "name": warning.name,
            "type": warning.type,
            "id": warning.id,
            "errorsCount": warning.errorList.length,
            "lastModified": new Date(),
            "errorDetails": warning.errorList,
            "url": this.getDetailPageUrl(warning.type, warning.id),
            "errorType": 'warnings'
          }
          this.errorsHandling.add(data);
        });
      }
    }
    if (res.hasOwnProperty('non_field_errors')) {
      if (res['non_field_errors'].length > 0) {
        let data = {
          "name": title?title:'Error',
          "errorsCount": res['non_field_errors'].length,
          "lastModified": new Date(),
          "errorDetails": res.non_field_errors,
          "errorType": 'errors'
        }
        this.errorsHandling.add(data);
      }
    }
    if (res.hasOwnProperty('field_errors')) {
      if (res['field_errors'].length > 0) {
        let data = {
          "name": title?title:'Error',
          "errorsCount": res['field_errors'].length,
          "lastModified": new Date(),
          "errorDetails": res.field_errors,
          "errorType": 'errors'
        }
        this.errorsHandling.add(data);
      }
    }
  }

  removeError(id){
    this.errorsHandling.remove(id);
  }

  getDetailPageUrl(type,id) {
    let coreurl = window.location.protocol + "//" + window.location.host + '/' + environment.base_url +"core/{page}/" + id;
    let channelurl = window.location.protocol + "//" + window.location.host + '/' +  environment.base_url +"channels/{page}/" + id;
    switch(type){
      case 'campaign': coreurl = coreurl.replace('{page}','campaignDetail'); return coreurl;
      case 'campaignadtarget': coreurl = coreurl.replace('{page}','goalDetail'); return coreurl;
      case 'lead': coreurl = coreurl.replace('{page}','leadDetail'); return coreurl;
      case 'lineitem': coreurl = coreurl.replace('{page}','lineItemDetail'); return coreurl;
      case 'proposal': coreurl = coreurl.replace('{page}','proposalDetail'); return coreurl;
      case 'proposalLineItem': coreurl = coreurl.replace('{page}','proposalLineItemDetail'); return coreurl;
      case 'advertiser': channelurl = channelurl.replace('{page}','advertiser'); return channelurl;
      case 'brand': channelurl = channelurl.replace('{page}','brand'); return channelurl;
      case 'agency': channelurl = channelurl.replace('{page}','agency'); return channelurl;
      case 'goal': coreurl = coreurl.replace('{page}','goalDetail'); return coreurl;
    }
  }

  async disableCreateorEditButton(buttonConfig, activeUrl, entityId ?: any) {
    let isDisabled = false;
    const activeRoute = this.router.url.split('/');
    const id = entityId ? entityId : activeRoute[activeRoute.length - 1];
    if (!isNaN(Number(id)) && buttonConfig && buttonConfig['meta'] && buttonConfig['meta']['checkIfCreateOrEditDisabled']) {
      let meta = buttonConfig['meta']['checkIfCreateOrEditDisabled'];
      const routerlist = meta['routerList'];
      if (routerlist) {
        let matchRoute = activeUrl === 'editFromSidePane' ? routerlist : routerlist.filter(route => activeUrl === route['routeUrl']);
        if (matchRoute && matchRoute.length > 0) {
          await this.service.getBaseURL(matchRoute[0]['apiURL'] + id).toPromise().then(async res => {
            if (res && res.results) {
              if ((meta['checkField'] && res.results[0] && !res.results[0][meta['checkField']]) || (!meta['checkField']) && !res.results[0]) {
                isDisabled = true;
                if (meta['snackbarMessage']) {
                  await this.setClientNameConventionForSentence(meta['snackbarMessage']).then(msg => {
                    buttonConfig['snackbarMessage'] = msg ? msg : meta['snackbarMessage'];
                  });
                }
              }
              return isDisabled;
            }
          }, err => {
            if (err) {
              isDisabled = false;
            }
          });
        }
      }
    }
    return isDisabled;
  }

  async setClientNameConventionForSentence(error) {
    if (error) {
      let clientNameConvention = [];
      await this.clientNameService.getClientNameConventions().toPromise().then(result => {
        if (result && Array.isArray(result)) {
          clientNameConvention = result;
          let errArr = error.split(" ");
          clientNameConvention.findIndex((el, index) => {
            if (errArr.includes(el.identifiers.toLowerCase()) || errArr.includes(el.identifiers)
              || errArr.includes(el.identifiers.charAt(0).toUpperCase() + el.identifiers.slice(1))) {
    
              if (errArr.indexOf(el.identifiers.charAt(0).toUpperCase() + el.identifiers.slice(1) > -1)) {
                let strIndex = errArr.indexOf(el.identifiers.charAt(0).toUpperCase() + el.identifiers.slice(1));
                errArr[strIndex] = clientNameConvention[index]['value'].toString();
              }
    
              if (errArr.indexOf(el.identifiers.toLowerCase())) {
                let strIndex = errArr.indexOf(el.identifiers.toLowerCase());
                errArr[strIndex] = clientNameConvention[index]['value'].toString();
              }
    
              if (errArr.indexOf(el.identifiers)) {
                let strIndex = errArr.indexOf(el.identifiers);
                errArr[strIndex] = clientNameConvention[index]['value'].toString();
              }
            }
          });
          error = errArr.join(' ');
          return error;
        }
      }, err => {
        return error;
      });
    }
    return error;
  }

  checkRouteToIncludeIcon(pageComponents) {
    let enableIcons = [];
    let topHalfIcons = {};
    let index = pageComponents.findIndex(el => el.name.includes("topHalfIcons"));

    if (index > -1) {
      topHalfIcons = JSON.parse(pageComponents[index].name);
      let icons = Object.keys(topHalfIcons['topHalfIcons']);
      icons.forEach(icon => {
        topHalfIcons['topHalfIcons'][icon].forEach(route => {
          if (this.router.url.includes(route)) {
            enableIcons.push(icon);
          }
        });
      });
    }

    return enableIcons;
  }

  getFormNameFromUrl(url) {
    if (url) {
      if (url.includes('lineItemDetail')) {
        return 'createLineItem';
      } else if (url.includes('proposalLineItemDetail')) {
        return 'proposalLICreateFromSingleEntityWizard';
      } else if (url.includes('goalDetail')) {
        return 'goalCreateFromSingleEntityWizard';
      }
    }
  }

  setDuplicateEntityForm(formName, id, leadId?:any) {
    let config;
    this.pageConfig.getButtonConfig('isSideHeader').subscribe((result: any) => {
      config = result.find(ele => ele.key == formName);
      if (config && config.type) {
        switch (config.type) {
          case 'lineItemWizard':
            this.disableCreateorEditButton(config, '/core/leadDetail', leadId).then(isDisabled => {
              if (isDisabled) {
                if (config['snackbarMessage']) {
                  this.setToast(config['snackbarMessage'], 'error');
                }
                return;
              } else {
                this.dataShare.toggleWizardState({ 'open': true, 'id': id, 'type': config.formName, 'title': config.name, 'createAnother': true, 'customDisplayData': false, 'duplicateData': true });
              }
            });

            break;
          case 'singleEntityFormWizard':
            localStorage.removeItem(config.sessionStorage);
            this.modalService.show(WizardMainComponent, {
              id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
              ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, id: id, 'duplicateData': true }
            });

            break;
        }
      }
    });
  }

  setCreateEntityForm(config) {
    switch (config.type) {
      case 'bulkWizard':
        localStorage.removeItem(config.sessionStorage);
        this.modalService.show(BulkWizardComponent, {
          id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
          ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key }
        });
        break;
      case 'singleEntityFormWizard':
        localStorage.removeItem(config.sessionStorage);
        this.modalService.show(WizardMainComponent, {
          id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
          ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, 'duplicateData': false }
        });
        break;
      case 'formWizard':
        localStorage.removeItem(config.sessionStorage);
        this.modalService.show(WizardComponent, {
          id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
          ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key }
        });
        break;
      case 'sidePane':
        this.dataShare.toggleAddState({ 'isOpened': true, 'activeURL': this.router.url, 'key': config.key, 'navigationUrl': config.redirectionURL });
        break;
      case 'lineItemWizard':
        localStorage.removeItem(config.sessionStorage);
        this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': config.formName, 'title': config.name, 'createAnother': true, 'customDisplayData': false, 'duplicateData': false });
        break;
      case 'creativesModal':
        const activeRoute = this.router.url.split('/');
        const urlId = activeRoute[activeRoute.length - 1];
        localStorage.removeItem(config.sessionStorage);
        this.modalService.show(CreativesModalComponent, {
          id: 12, class: 'modal-dialog-centered modal-md creatives-modal-width',
          ignoreBackdropClick: true, keyboard: false, initialState: { showHeader: true, urlId }
        });
        break;
      case 'documentUpload':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': DOC_UPLOAD[config.formName] });
        break;
      case 'isGenericComponent':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': GENERIC_DOC_UPLOAD[config.formName], 'isGenericComponent': true });
        break;
      case 'simulationModal':
        this.router.navigate(['/simulation/createSimulation'], { state: { formGroupConfig: config } });
        break;        
      default:
        break;
    }
  }

  setCreateEditForm(id, url, form) {
    this.pageConfig.getButtonConfig('isEdit').subscribe(async result => {
      if (result) {
        let buttonConfig = [];
        let editConfig = {};
        let isConfigDisabled = false;

        result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === url) { buttonConfig.push(el) } }));
        if (buttonConfig.length > 0) {
          editConfig = buttonConfig[0];
        } else {
          editConfig = null;
        }

        if (editConfig && editConfig['type']) {
          await this.disableCreateorEditButton(editConfig, 'editFromSidePane', id).then(isDisabled => {
            if (isDisabled) {
              isConfigDisabled = isDisabled;
            } else {
              editConfig['snackbarMessage'] = '';
            }
          });
          switch (editConfig['type']) {
            case 'bulkWizard':
              this.modalService['data'] = {id: 12,name: editConfig['key']};
              localStorage.removeItem(editConfig['sessionStorage']);
              this.modalService.show(BulkWizardComponent, {
                id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                ignoreBackdropClick: true, keyboard: false, initialState: { name: editConfig['key'], id: id, 'isConfigDisabled': isConfigDisabled, 'errorMessage': editConfig['snackbarMessage'] }
              });
              break;
            case 'singleEntityFormWizard':
              localStorage.removeItem(editConfig['sessionStorage']);
              this.modalService.show(WizardMainComponent, {
                id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                ignoreBackdropClick: true, keyboard: false, initialState: { name: editConfig['key'], id: id , 'isConfigDisabled': isConfigDisabled, 'errorMessage': editConfig['snackbarMessage'], 'duplicateData': false}
              });
              break;
            case 'formWizard':
              localStorage.removeItem(editConfig['sessionStorage']);
              this.modalService.show(WizardComponent, {
                id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                ignoreBackdropClick: true, keyboard: false, initialState: { name: editConfig['key'], id: id, 'isConfigDisabled': isConfigDisabled, 'errorMessage': editConfig['snackbarMessage'] }
              });
              break;
            case 'lineItemWizard':
              this.dataShare.toggleWizardState({ 'open': true, 'id': id, 'type': editConfig['formName'], 'title': editConfig['name'], 'createAnother': false, 'customDisplayData': false, 'isConfigDisabled': isConfigDisabled, 'errorMessage': editConfig['snackbarMessage'], 'duplicateData': false });
              break;
            case 'sidePane':
              this.dataShare.toggleEditPaneFromDTState({ 'isOpened': true, 'activeURL': this.router.url, 'id': id, 'key': form, 'isConfigDisabled': isConfigDisabled, 'errorMessage': editConfig['snackbarMessage'] });
              break;
            default:
              break;
          }
        }
      }
    });
  }

  async isCreateButtonHidden(buttonConfig, activeUrl, entityId ?: any) {
    let isDisabled = false;
    const id = entityId ? entityId : this.getIdFroRoute();
    if (!isNaN(Number(id)) && buttonConfig && buttonConfig['meta'] && buttonConfig['meta']['checkIfHidden']) {
      let meta = buttonConfig['meta']['checkIfHidden'];
      const routerlist = meta['routerList'];
      if (routerlist) {
        let matchRoute = routerlist.filter(route => activeUrl === route['routeUrl']);
        if ((matchRoute && matchRoute.length > 0)) {
          await this.service.getBaseURL(matchRoute[0]['apiURL'] + id).toPromise().then(async res => {
            if (res && res.results && res.results.length === 0) {
              isDisabled = true;
            }
            return isDisabled;
          }, err => {
            if (err) {
              isDisabled = false;
            }
          });
        }
      }
    }
    return isDisabled;
  }

  async checkIfEnityEditEnabled(id, url) {
    let isConfigDisabled = false;
    await this.pageConfig.getButtonConfig('isEdit').toPromise().then(async result => {
      if (result) {
        let buttonConfig = [];
        let editConfig = {};

        result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === url) { buttonConfig.push(el) } }));
        if (buttonConfig.length > 0) {
          editConfig = buttonConfig[0];
        } else {
          editConfig = null;
        }
        if (editConfig && editConfig['type'] && editConfig['meta'] && editConfig['meta']['checkIfButtonDisabled']) {
          await this.service.getBaseURL(editConfig['meta']['checkIfButtonDisabled']['url'] + id).toPromise().then(res => {
            if (res && res.results && res.results.length > 0) {
              isConfigDisabled = true;
            }
          }, err => {
            if (err) {
              isConfigDisabled = false;
            }
          });
        }
      }
    });
    return isConfigDisabled;
  }

  getMetaDataConfigsFormat(configs:any,data:any) {
    let metaData = [],count=0;
    if (configs && data) {
      Object.entries(data).filter(([key, value]) => value === null).map(([key]) => data[key] = '');
      Object.entries(configs.dataDict).forEach(([key]) => {
        let metaValue;
        if (configs.dataDict[key].hasOwnProperty('array') && configs.dataDict[key]['array'] && data[configs.dataDict[key].key].length > 0) {
          let arrayKey = configs.dataDict[key].arrayKey.split('__');
          metaValue = data[configs.dataDict[key].key].map(el => arrayKey[1] ? el[arrayKey[0]][arrayKey[1]] : el[arrayKey[0]]).join(", ");
        } else if (configs.dataDict[key].hasOwnProperty('array') && !configs.dataDict[key]['array']) {
          let metaKey = configs.dataDict[key].key.split('__');
          let metaData = data;
          if(metaKey){
            metaKey.forEach(key => {
              metaValue = metaData[key]
              metaData = metaValue;
            });
          }
        }
        metaData.push({ name: key, value: metaValue, pos: configs.dataDict[key]['pos'] ,pipe: configs.dataDict[key]['pipe']});
        count++;
      });
    }
    metaData.sort((a, b) => a.pos - b.pos);
    return [metaData,count];
  }
  
  getIdFroRoute() {
    const routes = this.router.url.split('/');
    return routes[routes.length - 1];
  }

  async setInitialValueFromDropdown(fields,form) {
    let value;
    if(fields && fields.metaData && fields.metaData['setInitialValueFromDropdown']) {
      let url = fields.url ? fields.url : '';
      if(url && form && form.controls && !form.controls[fields.key].value) {
        await this.service.getBaseURL(fields.url).toPromise().then(res => {
          if (res && res.results && res.results.length > 0) {
            value = res.results[0];
            return value;
          }
        });   
      } else {
        return value;
      }
    }
    return value;
  }
  
  async getRORevenueValue(isChangeDataValid,lookUpKeys,form,fields) {
    let data = {};
    let value;
    if(isChangeDataValid) {
      lookUpKeys.forEach(element => {
        data[element] = form.controls[element].value;
     });
     const checkForKey = fields.metaData['setValueBasedOnKeysValue']['checkForKey'];
     const url = fields.metaData['setValueBasedOnKeysValue']['url'];
     const mandatorykey = fields.metaData['setValueBasedOnKeysValue']['mandatorykey'];
     if(data[checkForKey] && data[checkForKey].hasOwnProperty('id') && !data[checkForKey][mandatorykey]) {
       data[checkForKey] =  await this.service.getBaseURL(url + data[checkForKey]['id']).toPromise().then(res => {
          if(res && res.results) {
            return  res.results[0];
          }
        });
      }
      let value = VoiroUtility.rateCalcForGoal(data);
      if(value) {
        value = fields.metaData['setValueBasedOnKeysValue']['valueDecimalPlace'] ? value.toFixed(fields.metaData['setValueBasedOnKeysValue']['valueDecimalPlace']) : value;
        return value;
      }
    }
    return value;
  }
  
  addEntityTab(entityDetails) {
    if (entityDetails.hasOwnProperty('meta') && entityDetails['meta'].hasOwnProperty('show_datatable')
      && entityDetails['meta']['show_datatable']) {
      this.dataShare.setEntityTab(entityDetails);
    }
  }

  getStrWithoutUnderscores(key: string) {
    return key.toUpperCase().split('_').join(' ');
  }

  errorToList(res: any): string[] {
    let list = [];

    if (res && res.hasOwnProperty('errors') && res['errors'].length > 0) {
      res.errors.forEach(error => {
        list = list.concat(error.errorList);
      });
    }

    return list;
  }

  setMetricParamsForSimulation(passedParams, externalData) {
    let report_parameters = {};
    report_parameters = passedParams['report_parameters'];
    if (passedParams && report_parameters) {
      if (report_parameters['date_range']) {
        report_parameters['date_range']['start_date'] = externalData['startDate'];
        report_parameters['date_range']['end_date'] = externalData['endDate'];
      }
      if (report_parameters['dimension_filters'] && Array.isArray(report_parameters['dimension_filters'])) {
        report_parameters['dimension_filters'] = [];
        let filterDict = {'filters' : []};
        let filter = {
          'field': 'dimension__name',
          'value': '',
          'operator_string': '=',
          'include': true
        }
        if (externalData['dimension'] && externalData['dimension'] === 1) {
          filter['value'] = 'LineItem';
        }
        if (externalData['dimension'] && externalData['dimension'] === 2) {
          filter['value'] = 'Goal';
        }
        if (externalData['dimension'] && externalData['dimension'] === 3) {
          filter['value'] = 'Custom';
        }
        filterDict['filters'].push(filter);
        report_parameters['dimension_filters'].push(filterDict);
      }
    }

    return {'report_parameters' : report_parameters};
  }

  replaceDictKeys(data, mappingKeys) {
    let obj = {};
    Object.keys(data).forEach(key => {
      if (data.hasOwnProperty(key)
        && data[key] !== null
        && data[key] !== undefined
       ) {
        if (mappingKeys && mappingKeys.length > 0) {
          if (mappingKeys.indexOf(key) > -1) {
            obj[key] = data[key];
          }
        } else {
          obj[key] = data[key];
        }
      }
    });
    return obj;
  }

  setToasterHTML(status, text , closeButtonText) {
    let spinner = '';
    switch(status) {
      case('success'):
           spinner = `<span class="icon2-ready" style="font-size: 14px;}"><span class="path1"></span><span class="path2"></span></span>`;
       break;

       case('generating'):
         spinner = '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div>';
       break;

       default:
         break;
    }
    this.dataShare.setSnackbarShow({
      msg: '',
      html: spinner + `<span class="ml-2 d-color sbh-14">${text} &nbsp;&nbsp;</span>`,
      action: [{
        text: closeButtonText
      }],
      timeout: 2500
    });
  }

}
