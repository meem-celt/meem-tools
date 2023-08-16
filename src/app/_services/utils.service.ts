import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { combineLatest, debounceTime, distinctUntilChanged, lastValueFrom, Observable, skip, startWith, Subscription, take } from 'rxjs';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';
import { PageComponentActionsService } from './pageConfig.service';
import { ErrorHandlingService } from './error-handling.service';
import { PrefrencesService } from './preferences.service';
import { VoiroUtility } from '../_utility/voiro.utility';
import { FormatTimePipe } from 'src/app/_pipes/formatTime/format-time.pipe';
import { AppConfig } from '../app.config';
import { Utility } from '../_helper/utils';
import { environment } from 'src/environments/environment';
import { differenceInMinutes } from 'date-fns/esm';
import { BaseInputField } from '../shared-module/custom-forms/base-input.field';
import { SimpleBulkOperationService } from '../wizard-module/_service/simple-bulk-operation.service';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {
  constructor(
    private service: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private errorsHandling: ErrorHandlingService,
    private config: AppConfig,
    private preferences: PrefrencesService,
    private formatTimePipe: FormatTimePipe,
    private simpleBulkService: SimpleBulkOperationService
  ) { }

  checkForClientNameConvention() {
    let clientNameConvention = [];
    this.service.getConfiguration('type=ClientNameConvention').subscribe(result => {
      if (result?.[0]?.config && Array.isArray(result[0].config)) {
        clientNameConvention = result[0].config;
      }
    });
    return clientNameConvention;
  }

  setClientNameConvention(name: string) {
    let conventionName = name;
    this.service.getConfiguration('type=ClientNameConvention').subscribe(result => {
      let clientNameConventions = result?.[0]?.config;
      if (clientNameConventions && Array.isArray(clientNameConventions)) {
        const index = clientNameConventions.findIndex(el => el.identifier.toLowerCase() === name.toLowerCase());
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

  isPageComponentActions(action) {
    let isPageComponentAction = false;
    const pageComponentActions = this.getPageComponentActions();
    let index = pageComponentActions.findIndex(el => el.name.includes(action));
    if(index > -1) {
      isPageComponentAction = true;
    }
    return isPageComponentAction;
  }

  appendURLEntity(name: string) {
    return name + this.router.url.split('/')[2];
  }

  getToasterTimeout(msgType) {
    let timeout = 5000;
    let pageComponentActions = this.getPageComponentActions();
    if (pageComponentActions && pageComponentActions.length > 0) {
      if (msgType === 'success') {
        let index = pageComponentActions.findIndex(el => el.name.includes("isSnackbarSuccessTimeout"));
        timeout = index > -1 ? Number(pageComponentActions[index].name.split('=')[1]) : 5000;
      }
      if (msgType === 'error') {
        let index = pageComponentActions.findIndex(el => el.name.includes("isSnackbarErrorTimeout"));
        timeout = index > -1 ? Number(pageComponentActions[index].name.split('=')[1]) : 5000;
      }
    }
    return timeout;
  }

  setToast(msg: any, extraOptions?: any, closeButtonText = 'Close') {
    if(extraOptions?.checkForNonFieldErrors){
      if (msg?.error) {
        msg = Object.keys(msg.error)[0] + ' ' + Object.values(msg.error)[0];
      }
    }
    this.dataShare.setSnackbar({action : 'add', data: {
      msg: msg,
      action: [
        {
          text: closeButtonText,
          onClick: (snack: any) => {
            this.clearToast(snack.id);
          }
        }
      ],
      timeout: 5000,
      ...extraOptions
    }});
  }

  clearToast(id?: string) {
    if (id) {
      this.dataShare.setSnackbar({ action: 'remove', id: id });
    } else {
      this.dataShare.setSnackbar({ action: 'clear' });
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
            "url": this.getDetailPageUrl(error.type, error.id).toString(),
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
            "url": this.getDetailPageUrl(warning.type, warning.id).toString(),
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
    if (res.hasOwnProperty('non_field_warnings')) {
      if (res['non_field_warnings'].length > 0) {
        let data = {
          "name": title?title:'Warnings',
          "errorsCount": res['non_field_warnings'].length,
          "lastModified": new Date(),
          "errorDetails": res.non_field_warnings,
          "errorType": 'warnings'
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

  getDetailPageUrl(type: string, id: string, base_url = true, slash = false) {
    let url = (slash ? '/' : '') + '{prefix}/{page}/';
    url = url.replace('{prefix}', (['advertiser', 'brand', 'agency'].includes(type) ? 'channels' : 'core'));
    let icon = '';
    let tooltip = '';
    switch(type) {
      case 'campaign': 
        url = url.replace('{page}', 'campaignDetail');
        icon = 'icon2-campaign';
        tooltip = 'Campaign';
        break;
      case 'campaignadtarget': 
      case 'goal': 
        url = url.replace('{page}', 'goalDetail');
        icon = 'icon2-goals';
        tooltip = 'Goal';
        break;
      case 'lead': 
        url = url.replace('{page}', 'leadDetail');
        icon = 'icon2-leads';
        tooltip = 'Lead';
        break;
      case 'lineItem': 
      case 'lineitem':
        url = url.replace('{page}', 'lineItemDetail');
        icon = 'icon2-line-item';
        tooltip = 'Line Item';
        break;
      case 'proposal': 
        url = url.replace('{page}', 'proposalDetail');
        icon = "icon3-proposal";
        tooltip = "Proposal";
        break;
      case 'proposalLineItem': 
        url = url.replace('{page}', 'proposalLineItemDetail');
        icon = "icon3-proposal-line-item";
        tooltip = "Proposal Line Item";
        break;
      case 'advertiser': 
        url = url.replace('{page}', 'advertiser');
        icon = 'icon2-advertiser';
        tooltip = 'Advertiser';
        break;
      case 'brand': 
        url = url.replace('{page}', 'brand');
        icon = 'icon2-brand';
        tooltip = 'Brand';
        break;
      case 'agency': 
        url = url.replace('{page}', 'agency');
        icon = 'icon2-agency';
        tooltip = 'Agency';
        break;
      default:
        break;
    }
    if (base_url) {
      return window.location.protocol + '//' + window.location.host + '/' + environment.base_url + url + id;
    } else {
      return {
        url: url,
        icon: icon,
        tooltip: tooltip
      };
    }
  }

  async disableCreateorEditButton(buttonConfig, activeUrl, entityId ?: any) {
    let returnDisabled = {
      'isDisabled': false,
      'snackbarMessage': '',
      'open': false
    };
    const activeRoute = this.router.url.split('/');
    const id = entityId ? entityId : activeRoute[activeRoute.length - 1];
    if (!isNaN(Number(id)) && buttonConfig && buttonConfig['meta'] && buttonConfig['meta']['checkIfCreateOrEditDisabled']) {
      let metaList = [];
      if (Array.isArray(buttonConfig['meta']['checkIfCreateOrEditDisabled'])) {
        metaList = buttonConfig['meta']['checkIfCreateOrEditDisabled'];
      } else {
        metaList = [buttonConfig['meta']['checkIfCreateOrEditDisabled']];
      }
      for (let i = 0; i < metaList.length; i++) {
        let meta = metaList[i];
        const routerlist = meta['routerList'];
        if (routerlist) {
          let matchRoute = activeUrl === 'isEdit' ? routerlist : routerlist.filter(route => activeUrl === route['routeUrl']);
          if (matchRoute && matchRoute.length > 0) {
            await lastValueFrom(this.service.getBaseURL(matchRoute[0]['apiURL'] + id)).then(async res => {
              if (res?.results || meta['checkExists']) {
                if ((meta['checkField'] && res.results[0] && !res.results[0][meta['checkField']]) 
                  || (!meta['checkField'] && ((meta['checkExists'] && res) || (!meta['checkExists'] && !res.results.length)))) {
                  returnDisabled['isDisabled'] = true;
                  returnDisabled['open'] = activeUrl === 'isEdit' && !(meta['open'] === false);
                  if (meta['snackbarUrl'] && meta['snackbarUrl']['field']) {
                    if (res.results[0][meta['snackbarUrl']['field']]) {
                      returnDisabled['snackbarMessage'] = meta['snackbarUrl']['snackbarMessage1'];
                    } else {
                      returnDisabled['snackbarMessage'] = meta['snackbarUrl']['snackbarMessage2'];
                    }
                  } else if (meta['snackbarMessage']) {
                    returnDisabled['snackbarMessage'] = meta['snackbarMessage'];
                  }
                  await this.setClientNameConventionForSentence(returnDisabled['snackbarMessage']).then((sentence) => {
                    returnDisabled['snackbarMessage'] = sentence;
                  });
                }
              }
            }, err => {
              if (err) {
                returnDisabled['isDisabled'] = false;
              }
            });
          }
        }
        if (returnDisabled['isDisabled']) {
          return returnDisabled;
        }
      }
    }
    return returnDisabled;
  }

  async setClientNameConventionForSentence(name: string, exactMatch = false) {
    if (name) {
      await lastValueFrom(this.service.getConfiguration('type=ClientNameConvention')).then(result => {
        let clientNameConvention = result?.[0]?.config;
        if (clientNameConvention && Array.isArray(clientNameConvention)) {
          for (let i = 0; i < clientNameConvention.length; i++) {
            let el = clientNameConvention[i];
            let exact = el.identifier;
            if (exactMatch) {
              if (name == exact) {
                name = el.value;
              }
            } else {
              let upperCase = this.toCase(exact, 'upper');
              let lowerCase = this.toCase(exact, 'lower');
              if (name.includes(exact) || name.includes(upperCase) || name.includes(lowerCase)) {
                if (name.includes(exact)) {
                  name = name.replace(exact, el.value);
                } else if (name.includes(upperCase)) {
                  name = name.replace(upperCase, this.toCase(el.value, 'upper'));
                } else if (name.includes(lowerCase)) {
                  name = name.replace(lowerCase, this.toCase(el.value, 'lower'));
                }
                break;
              }
            }
          }
          return name;
        }
      }, err => {
        return name;
      });
    }
    return name;
  }

  toCase(text: string, type: string) {
    let textArr = text.split(' ');
    if (type == 'upper') {
      textArr = textArr.map(word => word.charAt(0).toUpperCase() + word.slice(1));
    } else {
      textArr = textArr.map(word => word.charAt(0).toLowerCase() + word.slice(1));
    }
    return textArr.join(' ');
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

  async isCreateButtonHidden(buttonConfig, activeUrl, entityId ?: any) {
    let isDisabled = false;
    const id = entityId ? entityId : this.getIdFromRoute();
    if (!isNaN(Number(id)) && buttonConfig && buttonConfig['meta'] && buttonConfig['meta']['checkIfHidden']) {
      let meta = buttonConfig['meta']['checkIfHidden'];
      const routerlist = meta['routerList'];
      if (routerlist) {
        let matchRoute = routerlist.filter(route => activeUrl === route['routeUrl']);
        if ((matchRoute && matchRoute.length > 0)) {
          await lastValueFrom(this.service.getBaseURL(matchRoute[0]['apiURL'] + id)).then(async res => {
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
    await lastValueFrom(this.pageConfig.getButtonConfig('isEdit')).then(async result => {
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
          await lastValueFrom(this.service.getBaseURL(editConfig['meta']['checkIfButtonDisabled']['url'] + id)).then(res => {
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

  setDateTime(date: string, time?: string) {
    let newDate = new Date(date);
    if (time) {
      let hours = parseInt(time.split(':')[0]);
      let mins = parseInt(time.split(':')[1]);
      newDate.setHours(hours);
      newDate.setMinutes(mins);
    } else {
      newDate = this.formatTimePipe.transform(newDate)
    }
    return newDate;
  }

  getMetaDataConfigsFormat(configs:any,data:any): [any[], number] {
    let metaData = [],count=0;
    if (configs && data) {
      Object.entries(data).filter(([key, value]) => value === null).map(([key]) => data[key] = '');
      Object.entries(configs.dataDict).forEach(([key]) => {
        let metaValue: any;

        if (configs.dataDict[key].hasOwnProperty('currency')) {
          configs.dataDict[key]['currency'] = this.getValueFromInfiniteDepth(configs.dataDict[key]['currency'], data);
        }

        if (configs.dataDict[key].hasOwnProperty('dependantKey')) {
          configs.dataDict[key]['dependantKey']['value'] = this.getValueFromInfiniteDepth(configs.dataDict[key]['dependantKey']['key'], data);
        }

        if (configs.dataDict[key].hasOwnProperty('keys') && Array.isArray(configs.dataDict[key]['keys'])) {
          configs.dataDict[key]['keys'].forEach((configKey: string) => {
            data.hasOwnProperty(configKey) ? configs.dataDict[key][configKey] = data[configKey] : '';
          });
        }

        if (configs.dataDict[key].hasOwnProperty('range_keys')) {
          metaValue = [];
          let range_keys = Object.assign({}, configs.dataDict[key].range_keys);
          if (range_keys.hasOwnProperty('start_date') && range_keys.hasOwnProperty('end_date') &&
            range_keys.hasOwnProperty('start_time') && range_keys.hasOwnProperty('end_time') && Object.keys(data).length > 0) {
            let startDate = this.getValueFromInfiniteDepth(range_keys['start_date'], data);
            let startTime = this.getValueFromInfiniteDepth(range_keys['start_time'], data);
            let endDate = this.getValueFromInfiniteDepth(range_keys['end_date'], data);
            let endTime = this.getValueFromInfiniteDepth(range_keys['end_time'], data);
            metaValue.push(this.setDateTime(startDate, startTime));
            metaValue.push(this.setDateTime(endDate, endTime));
          }
        } else if (Array.isArray(configs.dataDict[key].key)) {
          metaValue = [];
          for (let i = 0; i < configs.dataDict[key].key.length; i++) {
            let value = this.getValueFromInfiniteDepth(configs.dataDict[key].key[i], data);
            metaValue.push(value ? (configs.dataDict[key]?.pipe === 'dateTimeRange' ? this.setDateTime(value) : value) : '');
          }
          if (!metaValue.filter(val => val).length) {
            metaValue = [];
          }
        } else if (configs.dataDict[key].hasOwnProperty('array') && configs.dataDict[key]['array'] && data[configs.dataDict[key].key].length > 0) {
          let arrayKey = configs.dataDict[key].arrayKey.split('__');
          metaValue = data[configs.dataDict[key].key].map(el => arrayKey[1] ? el[arrayKey[0]][arrayKey[1]] : el[arrayKey[0]]).join(", ");
        } else {
          metaValue = this.getValueFromInfiniteDepth(configs.dataDict[key].key, data);
          if (configs.dataDict[key].arrayKey) {
            metaValue = metaValue.map((el: any) => this.getValueFromInfiniteDepth(configs.dataDict[key].arrayKey, el));
          }
          if (['array', 'approvers'].includes(configs.dataDict[key]?.pipe)) {
            metaValue = metaValue.join(", ");
          }
          if (configs.dataDict?.[key]?.['secondaryKey'] && (metaValue || (typeof (metaValue) === 'number' && !isNaN(metaValue)))) {
            const secondaryKeyValue = this.getValueFromInfiniteDepth(configs.dataDict[key].secondaryKey, data);
            metaValue = metaValue + (secondaryKeyValue ? (' / ' + secondaryKeyValue) : (configs.dataDict?.[key]?.['notAvailableText'] ? ' / ' + configs.dataDict[key]['notAvailableText'] : ''));
          }
        }
        let config = configs.dataDict[key];
        if (config?.iconsReform) {
          config['icons'] = [this.getDetailPageUrl(this.getValueFromInfiniteDepth(config.iconsReform, data), '', false, true)];
        }
        let valid = true;
        if (config?.conditionalShow) {
          eval(config.conditionalShow);
        }
        if(config.hasOwnProperty('keyPipe') && data?.[key]) {
            config['keyValue'] = data[key];
        }
        if(config.hasOwnProperty('checkIfImage') && data?.[config['checkIfImage']]) {
          config['imageName'] = data?.[config['checkIfImage']];
          config['url'] = data['url']
        }
        if (valid) {
          metaData.push({ name: key, value: metaValue, pos: configs.dataDict[key]['pos'], pipe: configs.dataDict[key]['pipe'], tooltipPos: configs.dataDict[key].hasOwnProperty('tooltipPos') ? configs.dataDict[key]['tooltipPos'] : 'left', config: config });
          count++;
        }
      });
    }
    metaData.sort((a, b) => a.pos - b.pos);
    return [metaData, count];
  }
  
  getIdFromRoute() {
    let activeUrl;
    let id;
    [activeUrl, id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    return id;
  }

  getRoute() {
    let activeUrl;
    let id;
    [activeUrl, id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    return activeUrl;
  }

  async setInitialValueFromDropdown(fields,form) {
    let value;
    if(fields && fields.metaData && fields.metaData['setInitialValueFromDropdown']) {
      let url = fields.url ? fields.url : '';
      if(url && form && form.controls && !form.controls[fields.key].value) {
        await lastValueFrom(this.service.getBaseURL(fields.url)).then(res => {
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
       data[checkForKey] =  await lastValueFrom(this.service.getBaseURL(url + data[checkForKey]['id'])).then(res => {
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

        if(externalData['dimension'] && externalData['dimension']['name']) {
          filter['value'] = externalData['dimension']['name'];
        } else {
          filter['value'] = externalData['dimension'] === 'Inventory' ? 'LineItem' : externalData['dimension'];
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
  
  setToasterHTML(status: string, text: string, closeButtonText? :string , multipleErrors?) {
    let spinner = '';
    switch (status) {
      case ('success'):
        spinner = `<span class="icon2-ready" style="font-size: 14px;}"><span class="path1"></span><span class="path2"></span></span>`;
        break;
      case ('generating'):
        spinner = '<div class="spinner-border text-primary" role="status"><span class="sr-only"></span></div>';
        break;
      case ('warning'):
        spinner = '<div class="icon3-info sbh-20 text-primary" role="status"></div>';
        break;
      default:
        break;
    }
    let snackbarText = !multipleErrors ? text : '';
    if(multipleErrors && Array.isArray(multipleErrors)) {
      let innerText = ''
      multipleErrors.forEach(error => {
        innerText += `<div class="mt-1">${error}&nbsp;&nbsp;</div>`
      });
      snackbarText = `<div class="mx-0>${innerText}</div>`
    }
    this.setToast('', { html: spinner + `<span class="ms-2 d-color sbh-14">${snackbarText} &nbsp;&nbsp;</span>` }, closeButtonText);
  }

  isFileExtensionMatching(filename, extensions) {
    if(filename) {
      const regexString = new RegExp(extensions.replace(/,/g,'|') + "$/i");
      if (!filename.match(regexString)) {
        return false;
      } else {
        return true;
      }
    }
  }

  getUpdatedFieldRelatedInfo(fieldKey, data, formFields, updateFieldMeta?) {  
    let value;
    let name;
    let type;
    if(data) {
      if (data[fieldKey]) {
        value = data[fieldKey];
      } else if (updateFieldMeta && updateFieldMeta[fieldKey]) {
        value = data[updateFieldMeta[fieldKey]];
      }
    }

    if(formFields && formFields.length >= 0) {
      name = formFields.filter(el => el.key === fieldKey)[0] ? formFields.filter(el => el.key === fieldKey)[0]['label'] : '-';
      type = formFields.filter(el => el.key === fieldKey)[0] ? formFields.filter(el => el.key === fieldKey)[0]['controlType'] : '-';
    }
    return {'name': name, 'type' : type, 'previousValue' : value};
  }

  getcommaSeparatedNumber(value: number, locale: string, options?: any) {
    if (value == null) {
      value = 0;
    }
    let maximumFractionDigits = options['maximumFractionDigits'];
    let regex = new RegExp('\\D' + '0'.repeat(Number(maximumFractionDigits)) + '$');
    let formattedValue = value.toLocaleString(locale, options);
    formattedValue = formattedValue.replace(regex, '');

    let decimalSplit = formattedValue.split('.');
    let decimalCount = decimalSplit?.[1]?.length ?? 0;

    if (decimalCount) {
      formattedValue = formattedValue + (decimalCount == 0 ? '.' : '') + '0'.repeat(maximumFractionDigits - decimalCount);
    }
    return formattedValue;
  }

  getValueFromInfiniteDepth(key: string, obj: any): any {
    let value = '';
    if (obj && Object.keys(obj).length) {
      let keyArray = key.split('__');
      if (keyArray) {
        keyArray.forEach(key => {
          if (obj[key] || obj[key] === 0) {
            value = obj[key];
            obj = value;
          } else {
            obj = {};
          }
        });
      }
    }
    if (!Array.isArray(value) && typeof value == 'object') {
      value = '';
    }
    return value;
  }

  showDialogBox(metaInfo) {
    let extraOptions = metaInfo?.options ? metaInfo.options : {};
    const SubscribeObservable = new Observable((observer) => {
      if (metaInfo) {
        this.dataShare.showDialogBox({
          icon: metaInfo['icon'],
          title: metaInfo['title'],
          irreversible: metaInfo['irreversible'] ? true : false,
          isBackdropDisabled: metaInfo['isBackdropDisabled'] ? true : false,
          message: metaInfo['message'] ? metaInfo['message'] : '',
          formName : metaInfo['formName'] ? metaInfo['formName'] : '',
          class: 'modal-dialog-centered modal-md popup-modal-width',
          ...extraOptions,
          actions: [
            {
              isHidden : metaInfo['isDiscardButtonDisable'] ? metaInfo['isDiscardButtonDisable'] : false,
              text: metaInfo['discardText'] ? metaInfo['discardText'] : "No",
              class: metaInfo['discardClass'] ? metaInfo['discardClass'] : "btn btn-light btn-lg sbh-14 d-color me-2",
              onClick: () => {
                observer.next(false);
              }
            }, {
              text: metaInfo['submitText'] ? metaInfo['submitText'] : "Yes",
              class: metaInfo['submitClass'] ? metaInfo['submitClass'] : "btn btn-primary sbh-14 btn-lg",
              closeable: metaInfo['closeable'] ? true : false,
              submit: metaInfo['submit'] ? true : false,
              onClick: ($event) => {
                observer.next(metaInfo['submit'] ? $event : true);
              }
            }
          ]
        });
      } else {
        observer.next(true);
      }
    });
    return SubscribeObservable;
  }
  
  getUrlBasedOnContentType(type) {
    switch(type) {
      case 'Lead':case 'lead': return this.config.lead.replace(this.config.baseUrl,'');
      case 'Campaign': case 'campaign': return this.config.campaign.replace(this.config.baseUrl,'');
      case 'lineitem': case 'lineItem': case 'Line item': return this.config.lineItem.replace(this.config.baseUrl,'');
      case 'Proposal': return this.config.proposal.replace(this.config.baseUrl,'');
      case 'Proposal line item': return this.config.proposalLineItem.replace(this.config.baseUrl,'');
      case 'campaignadtarget': case 'Campaign ad target': return this.config.goal.replace(this.config.baseUrl,'');
      case 'Advertiser': return this.config.advertiser.replace(this.config.baseUrl,'');
      case 'Brand': return this.config.brand.replace(this.config.baseUrl,'');
      case 'Agency': return this.config.agency.replace(this.config.baseUrl,'');
      case 'Ticket': return this.config.ticket.replace(this.config.baseUrl,'');
      case 'default': '';
    }
  }

  isObjectEmpty(obj: any): boolean {
    let isEmpty = true;
    for (let key in obj) {
      if (obj[key]) {
        isEmpty = false;
        break;
      }
    }
    return isEmpty;
  }
  
  isFileAllowed(fileName: string, allowedFiles: Array<string>) {
    let isFileAllowed = false;
    const regex = /(?:\.([^.]+))?$/;
    const extension = regex.exec(fileName);
    if (undefined !== extension && null !== extension) {
      for (const ext of allowedFiles) {
        if (ext === extension[0]) {
          isFileAllowed = true;
        }
      }
    }
    return isFileAllowed;
  }
  
  showErrorsOnPushToAdserver(context: string, id: any) {
    this.service.getBaseURL(`core/${context}/${id}/get_failed_job_tracker_data/`).subscribe(error => {
      this.setErrors(error);
    });
  }

  async getNoTargetingServers() {
    let noTargetingServers = [];
    await lastValueFrom(this.preferences.getPreferences()).then(preferences => {
      let index = preferences.findIndex(preference => preference['name'] == 'noTargetingServer');
      if (index > -1) {
        noTargetingServers = preferences[index]['value'].split(',');
      }
    })
    return noTargetingServers;
  }
  
  setSubmitData(existingData: any, updateData: any, fields?: BaseInputField<any>[]) {
    let customFieldKeys = [];
    let returnData = {};
    let customFieldsData = {};
    if (fields && Array.isArray(fields)) {
      fields.forEach(el => {
        if (el.metaData?.['isCustomField']) {
          let key = el.metaData?.['customFieldDict'] ?? 'customFields';
          if (!customFieldKeys.includes(key)) {
            customFieldKeys.push(key);
          }
        }
      });
    } else {
      customFieldKeys.push('customFields');
    }
    if (!existingData) {
      existingData = {};
    }
    customFieldKeys.forEach(customFieldKey => {
      if (existingData[customFieldKey] && updateData[customFieldKey]) {
        customFieldsData[customFieldKey] = { ...existingData[customFieldKey], ...updateData[customFieldKey] };
      }
    });
    returnData = { ...existingData, ...updateData };
    Object.keys(customFieldsData).forEach(customFieldKey => {
      returnData[customFieldKey] = customFieldsData[customFieldKey];
    });
    return returnData;
  }

  getAdditionalDataByURL(metaData) {
    if (metaData?.['getAdditionalDataByURL']?.['url']) {
      const pullDataMeta = metaData?.['getAdditionalDataByURL'];
      this.dataShare.setLoaderState({ loading: true });
      this.service.getBaseURL(pullDataMeta['url']).subscribe({
        next: res => {
          this.dataShare.setLoaderState({ loading: false });
          pullDataMeta['successMessage'] ? this.setToast(pullDataMeta['successMessage']) : '';
        }, error: err => {
          this.dataShare.setLoaderState({ loading: false });
          pullDataMeta['errorMessage'] ? this.setToast(pullDataMeta['errorMessage']) : '';
        }
      });
    }
  }

  setDropdownDataByTime(start, isToday?:Boolean) {
    let dropdownValues = [];
    let dropDownDataByTime = JSON.parse(localStorage.getItem('dropDownDataByTime'));
    if(dropDownDataByTime) {
      dropdownValues = dropDownDataByTime;
       let currentHour = Number(start.toLocaleString('en-US', { hour: 'numeric', hour12: false }));
       let currentMinute = Number(start.toLocaleString('en-US', { minute: 'numeric', hour12: false }));
       currentHour = currentMinute >= 30 ? currentHour + 1 : currentHour;
       isToday ? start.setHours(currentHour, currentMinute >= 30 ? 0 : 30, 0) : start.setHours(0, 0, 0);
       let startDate = start.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit' });
       startDate = startDate === '12:00 AM' && isToday ? '11:59 PM' : startDate;
       let index = dropdownValues.findIndex(el => el.name === startDate);
       if(index > 0) {
          dropdownValues = dropdownValues.splice(index, dropdownValues.length - 1);
       }
    } else {
      let i = 0;
      const end = new Date().setHours(23, 59, 59); //12 AM;
      start.setHours(0, 0, 0); 
      while (start <= end) {
        const time = {
          'id': i++,
          'name': start.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit' }),
          'value': differenceInMinutes(new Date(end), new Date(start)) === 29 ? start.setMinutes(start.getMinutes() + 29) : start.setMinutes(start.getMinutes() + 30)
        };
        dropdownValues.push(time);
      }
      localStorage.setItem('dropDownDataByTime', JSON.stringify(dropdownValues));
    }
    return dropdownValues;
  }

  setToggleButtonCSS(buttonCSS, defaultButtonCSS) {
    document.documentElement.style.setProperty(`--switch_width`, buttonCSS?.['switch_width'] ? buttonCSS['switch_width'] : defaultButtonCSS['switch_width']);
    document.documentElement.style.setProperty(`--switch_height`, buttonCSS?.['switch_height'] ? buttonCSS['switch_height'] : defaultButtonCSS['switch_height']);
    document.documentElement.style.setProperty(`--slider_width`, buttonCSS?.['slider_width'] ? buttonCSS['slider_width'] : defaultButtonCSS['slider_width']);
    document.documentElement.style.setProperty(`--slider_height`, buttonCSS?.['slider_height'] ? buttonCSS['slider_height'] : defaultButtonCSS['slider_height']);
  }

  setUrlByDateParams(currentConfigMeta, url) {
    if(currentConfigMeta?.['setParamsByDateString']?.['key']) {
      const key = currentConfigMeta['setParamsByDateString']['key'];
      const startDateParam = currentConfigMeta['setParamsByDateString']['startDateParam'];
      const endDateParam = currentConfigMeta['setParamsByDateString']['endDateParam'];
      let finalParams = {};
      let dateFormatData = Utility.setDateFormatBasedOnString(key);
      if(Array.isArray(dateFormatData) && dateFormatData.length === 2) {
        if((startDateParam || endDateParam)) {
          startDateParam ? finalParams[startDateParam] = dateFormatData[0] : '';
          endDateParam ? finalParams[endDateParam] = dateFormatData[1] : ''; 
        } else {
          finalParams[currentConfigMeta['setParamsByDateString']['param']] = dateFormatData.join(',');
        }
      } else if(dateFormatData && currentConfigMeta?.['setParamsByDateString']?.['param']){
        finalParams[currentConfigMeta['setParamsByDateString']['param']] = dateFormatData;
      }
      url = url ? url + (url.slice(-1) !== '?' ? '&' : '') + this.service.toQueryParams(finalParams) + '&' : '';
    }
    return url;
  }

  removeCustomFieldsData(data, fields?) {
    let customFieldKeys = ['customFields'];
    if (fields && Array.isArray(fields) && fields.some(el => el?.metaData && el['metaData'].hasOwnProperty('customFieldDict'))) {
      fields && fields.forEach(el => el.metaData?.['isCustomField'] && el.metaData?.['customFieldDict'] && !customFieldKeys.includes(el.metaData?.['customFieldDict']) ? customFieldKeys.push(el.metaData['customFieldDict']) : '');
    }
    customFieldKeys.forEach(customFieldKey => {
      if (data.hasOwnProperty(customFieldKey)) {
        Object.assign(data, data[customFieldKey]);
        delete data[customFieldKey];
      }
    });
  }

  setErrForControl(control , errorArr) {
    control.setErrors({ 'customError': errorArr });
    control['customError'] = errorArr;
    control.markAsDirty();
    control.markAsTouched();
  }

  setErrorsForArr(errorArr, formArray, meta, parentFormGroup) {
    errorArr.forEach((response, index) => {
      let fieldErrorListener: Observable<any>[] = [];
      const controls = formArray.controls?.[index]?.['controls'] ?? '';
      if (controls) {
        formArray.controls[index]['customError'] = [];
        const identifier = meta?.['updateFieldIdentifier'] ?? 'id';
        if (response.hasOwnProperty(identifier)) {
          controls[identifier].setValue(response[identifier]);
          if (meta?.['updateFieldsAfterSubmit'] && Array.isArray(meta['updateFieldsAfterSubmit'])) {
            setTimeout(() => {
              meta['updateFieldsAfterSubmit'].forEach(el => {
                controls[el] ? controls[el].setValue(response[el]) : '';
              });
            }, 500);
          }
        } else {
          Object.keys(response).map(errorField => {
            if (controls[errorField]) {
              this.setErrForControl(controls[errorField], response[errorField]);
              fieldErrorListener.push(controls[errorField].valueChanges.pipe(startWith(controls[errorField].value)));
            } else {
              errorField !== 'apiStatus' ? (Array.isArray(response[errorField]) ? formArray.controls[index]['customError'] = response[errorField] : formArray.controls[index]['customError'].push(response[errorField])) : '';
              if(formArray.controls[index]['customError'].length > 0) {
                formArray.controls[index].setErrors(formArray.controls[index]['customError'][0]);
                let subscription: Subscription = formArray.controls[index].valueChanges.pipe(debounceTime(500), distinctUntilChanged()).subscribe(el => {
                  const customErrArr = formArray.controls?.[index]?.['customError'] ?? [];
                  formArray.controls[index].setErrors(null);
                  formArray.controls[index]['customError'] = '';
                  if (meta?.['checkForValidation']?.['checkForUniqueValidation']?.['error']
                    && Array.isArray(customErrArr)
                    && customErrArr.includes(meta['checkForValidation']['checkForUniqueValidation']['error'])) {
                    const validationPayloadArr = this.simpleBulkService.checkForValidation(formArray.value, meta);
                    validationPayloadArr ? this.setErrorsForMultiInputFields(validationPayloadArr.finalPayload, formArray, parentFormGroup, meta) : '';
                    if (!validationPayloadArr?.finalPayload?.[index].hasOwnProperty('over_all_errors') && subscription) {
                      subscription.unsubscribe();
                    }
                  } else {
                    if (subscription) {
                      subscription.unsubscribe();
                    }
                  }
                });
              }
            }
          });
        }
      }
      if(fieldErrorListener.length > 0) {
        let subscription:Subscription = combineLatest(fieldErrorListener).pipe(skip(1), take(1), debounceTime(1000)).subscribe(res => {
          Object.keys(controls).forEach(el => {
            if (controls[el].status === 'INVALID') {
              controls[el].setErrors(null)
              controls[el]['customError'] = '';
              if (subscription) { subscription.unsubscribe() };
            }
          });
        });
      }
    });
  }

  setErrorsForMultiInputFields(errorArr, formArray, parentFormGroup, meta) {
    let isError = false;
    if(Array.isArray(errorArr)) {
      this.setErrorsForArr(errorArr, formArray, meta, parentFormGroup);
      isError = true;
    } else {
      Object.keys(errorArr).forEach(el => {
        if (Array.isArray(errorArr[el])) {
          this.setErrorsForArr(errorArr[el], formArray, meta, parentFormGroup);
          isError = true;
        } else if (typeof (errorArr[el]) === 'object') {
          Object.keys(errorArr[el]).forEach(errorField => {
            const control = parentFormGroup.controls[errorField];
            if (control && errorArr?.[el]?.[errorField]) {
              this.setErrForControl(control, errorArr[el][errorField]);
            } else {
              if(errorField === 'over_all_errors') {
                formArray.setErrors(errorArr[el][errorField])
                formArray['customErrors'] = errorArr[el][errorField];
                isError = true;
              }
            }
          });
        }
      });
    }
    if (isError && formArray) {
      formArray.valueChanges.subscribe(el => {
        if (formArray['customErrors']) {
          formArray.setErrors(null);
          formArray['customErrors'] = '';
          formArray['customWarning'] = '';
        }
      });
    }
  }

  async checkIfActionAllowed(meta: any, rowData: any) {
    let isActionAllowed = false;

    switch (meta.type) {
      case ('api'):
        let url = meta?.url;
        if (meta?.url) {
          if (meta?.checkForParams) {
            let params = {};
            Object.keys(meta?.checkForParams).forEach(el => {
              Object.assign(params, { [meta.checkForParams[el]]: rowData[el] });
            });
            if (this.isObjectEmpty(params)) {
              return false;
            }
            url = meta.url + this.service.toQueryParams(params);
          }
          let result = await lastValueFrom(this.service.getBaseURL(url));
          isActionAllowed = (result?.results && Array.isArray(result.results) && result.results?.[0]?.[meta?.lookUpKey]) ? true : result?.[meta?.lookUpKey] ?? false;
        }
        break;
      case ('eval'):
        eval(meta.eval);
        break;
    }

    return isActionAllowed;
  }

  getParamsFromFragment(url) {
    let returnParams = {};
    const params: [] = url.split("#")[1].split("&");
    params.forEach((param: string) => {
      const split_param = param.split("=");
      if (split_param.length) {
        returnParams[split_param[0]] = split_param[1];
      }
    })
    return returnParams;
  }
}
