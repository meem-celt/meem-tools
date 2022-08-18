
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, addHours, format, isToday, startOfTomorrow, toDate, lastDayOfWeek} from 'date-fns';
import { isTomorrow } from 'date-fns/esm';
import { Utility } from '../_helper/utils';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';
import { UtilsService } from './utils.service';

@Injectable({
  providedIn: 'root'
})

export class NotificationService {
  constructor(private service: ApiService,
    private router: Router,
    private utilsService: UtilsService,
    private dataShare: DataShareService) { }
  setTabsData(result, tabs, currentTab, clickThroughUrlConfigs, count) {
    tabs = result[0]?.tab ? result[0].tab.filter(el => el.displayName) : [];
    if (tabs.length > 0) {
      currentTab = tabs[0];
      count = (new Array(tabs.length).fill(0));
    }
    clickThroughUrlConfigs = result[0].meta?.['clickThroughUrl'] ? result[0].meta['clickThroughUrl'] : {};
    count = [];
    return { tabs: tabs, currentTab: currentTab, count: count, clickThroughUrlConfigs: clickThroughUrlConfigs };
  }

  setURLToDetailPage(clickThroughUrlConfig, content_type, content_id) {
    if (content_type && clickThroughUrlConfig[content_type] && content_id && !isNaN(Number(content_id))) {
      return clickThroughUrlConfig[content_type] + content_id;
    } else {
      return [];
    }
  }

  navigateToPage(notification, url, configMeta, entityTabData) {
    if(Array.isArray(url) && url.length >= 0) {
      const model_type = notification?.push_notification?.content_type?.model ? notification.push_notification.content_type.model : '';
      if(configMeta['sidePaneClickThroughConfig']?.[model_type]?.['paneType']){
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });
        setTimeout(() => {
          this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': configMeta['sidePaneClickThroughConfig'][model_type]['paneType'], currentTab : configMeta['sidePaneClickThroughConfig'][model_type]['currentTab'] });
        }, 500);
      }
    } else {
      this.router.navigateByUrl(url, { state: { entityTabData: entityTabData } });
      if(entityTabData?.['tabConfig']) {
        this.utilsService.addEntityTab(entityTabData['tabConfig']);
      }
    }
  }

  markNotificationAsRead(notification, key, url, configMeta, entityTabData?) {
    if (!notification['is_read']) {
      this.service.markNotificationAsRead(notification[key], { 'is_read': true }).subscribe(res => {
          this.navigateToPage(notification, url, configMeta, entityTabData);
      });
    } else {
      this.navigateToPage(notification, url, configMeta, entityTabData);
    }
  }

  setUrlByDateParams(currentConfigMeta, url) {
    if(currentConfigMeta?.['setParamsByDateString']?.['key']) {
      const key = currentConfigMeta['setParamsByDateString']['key'];
      const startDateParam = currentConfigMeta['setParamsByDateString']['startDateParam'];
      const endDateParam = currentConfigMeta['setParamsByDateString']['endDateParam'];
      let finalParams = {};
      let dateFormatData =  Utility.setDateFormatBasedOnString(key);
      if(Array.isArray(dateFormatData) && dateFormatData.length === 2  && startDateParam && endDateParam) {
          finalParams[startDateParam] = dateFormatData[0];
          finalParams[endDateParam] = dateFormatData[1];
      } else if(dateFormatData && currentConfigMeta?.['setParamsByDateString']?.['param']){
        finalParams[currentConfigMeta['setParamsByDateString']['param']] = dateFormatData;
      }
      url = url ? url + '&' + this.service.toQueryParams(finalParams) + '&' : '';
    }
    return url;
  }

  setMarkAsReadBeforeNavigation(url, notification, key, configMeta) {
    if(notification?.push_notification?.is_bulk && notification?.push_notification?.context_json) {
      const JSONData = notification.push_notification.context_json;
      this.service.getWidgetTabConfigurations(JSONData.condition).subscribe(config => {
        if(config?.results?.[0]) {
          let currentConfigMeta = config.results[0]?.meta ? config.results[0].meta : {};
          config.results[0].countEndPoint = this.setUrlByDateParams(currentConfigMeta, config.results[0].countEndPoint);
          this.markNotificationAsRead(notification, key, 'core', configMeta, { 'tabConfig' : config.results[0] });
        }
      });
    } else {
      if (url && notification?.[key]) {
        this.markNotificationAsRead(notification, key, url, configMeta);
      }
    }
  }

  setTimeStringToDateFormat(formData, type) {
    const hr = Number(formData[type].slice(0, formData[type].indexOf(':')));
    const min = Number(formData[type].slice(formData[type].indexOf(':') + 1, formData[type].indexOf(' ')));
    const date = formData.date ? new Date(formData.date) : new Date();
    if (!isNaN(hr) && !isNaN(min)) {
      return new Date(date.setHours(formData[type].includes('PM') && hr !== 12 ? hr + 12 : hr === 12 && formData[type].includes('AM') ? 0 : hr, min, 0));
    }
  }

  getWeekend(date, difference: number) {
    const lastDay = date.getDate() - (date.getDay() - 1) + difference;
    return new Date(date.setDate(lastDay));
  }

  setDataForEachDay(el, formData, isCustom, isSetCustomDataInForm) {
    if (formData?.option === 'Default') {
      // DND will be enabled from 12 AM till the next day 9 AM for weekdays and from Saturday to Monday till midnight for weekend
      formData.endTime = (el.name.includes('SAT') || el.name.includes('SUN')) ? '11:59 PM' : formData.endTime;
    }
    if (formData?.option === 'Week End') {
      // DND will be enabled from Saturday midnight to Monday till 9 AM
      formData.endTime = (el.name.includes('SAT') || el.name.includes('SUN')) ? '11:59 PM' : el.name.includes('MON') ? formData.endTime : '';
    }
    let is_active = !formData?.['startTime'] || !formData?.['endTime'] ? false : (formData['option'] === 'Week Days' && (el['name'].toLowerCase() === 'saturday' || el.name.toLowerCase() === 'sunday')) || (formData?.startTime && formData?.endTime && !formData?.is_active && isCustom) ? false : true;
    let eachDayData = { "day": el.name, "is_active": is_active };
    if (isSetCustomDataInForm) {
      eachDayData["startTime"] = this.setLocalStringTime(formData, 'startTime');
      eachDayData["endTime"] = this.setLocalStringTime(formData, 'endTime');
    } else {
      if(formData?.startTime && formData?.endTime && this.setTimeStringToDateFormat(formData, 'startTime') > this.setTimeStringToDateFormat(formData, 'endTime')) {
        return;
      }
      eachDayData["startTime"] =  formData?.startTime && formData?.endTime && this.setTimeStringToDateFormat(formData, 'startTime') ? Utility.toISOLocal(this.setTimeStringToDateFormat(formData, 'startTime')).split('T')[1] : "",
      eachDayData["endTime"] =  formData?.startTime && formData?.endTime && this.setTimeStringToDateFormat(formData, 'endTime') ? Utility.toISOLocal(this.setTimeStringToDateFormat(formData, 'endTime')).split('T')[1] : ""
    }
    return eachDayData;
  }

  async setWeeklyData(formData, isCustom = false, isSetCustomDataInForm?) {
    let dayOfWeekMapping = {};
    let customDataInForm = [];
    await this.service.getWeekDays().toPromise().then(async result => {
      if (result) {
        await result.forEach((el, index) => {
          el.name = el.name === 'THU' ? 'THURSDAY' : el.name;
          if (isSetCustomDataInForm) {
            customDataInForm.push(this.setDataForEachDay(el, formData?.[el.name.toLowerCase()] ? formData[el.name.toLowerCase()] : {}, isCustom, true));
          } else {
            const dataByDay = isCustom ? this.setDataForEachDay(el, formData[index], isCustom, false) : this.setDataForEachDay(el, formData, isCustom, false);
            if(dataByDay) {
              dayOfWeekMapping[(el.name).toLowerCase()] = isCustom ? this.setDataForEachDay(el, formData[index], isCustom, false) : this.setDataForEachDay(el, formData, isCustom, false);
            }
          }
        });
      }
    });
    return isSetCustomDataInForm ? customDataInForm : dayOfWeekMapping;
  }

  setFormDataForDND(formData) {
    let weekData;
    if (formData?.['option']) {
      switch (formData['option']) {
        case ('Everyday'):
        case ('Week Days'):
        case ('Week End'):
        case ('Default'):    
          let getWeeklyData = async () => await this.setWeeklyData(formData);
          weekData = getWeeklyData();
          break;

        case ('Custom'):
          let getCustomWeeklyData = async () => await this.setWeeklyData(formData['value'], true);
          weekData = getCustomWeeklyData();
          break;
      }
      return weekData;
    }
  }

  async setPostDataForNotification(value, formData?) {
    let data;
    switch (value) {
      case ("1 hour"):
        data = { "startTime": new Date(), "endTime": addHours(toDate(new Date()), 1) };
        break;

      case ("2 hours"):
        data = { "startTime": new Date(), "endTime": addHours(toDate(new Date()), 2) };
        break;

      case ("Weekend"):
        data = { "startTime": lastDayOfWeek(new Date()), "endTime": new Date(lastDayOfWeek(new Date(), { weekStartsOn: 2 }).setHours(9, 0, 0)) };
        break;

      case ("Until Tomorrow"):
        data = { "startTime": new Date(), "endTime": new Date(startOfTomorrow().setHours(9, 0, 0)) };
        break;

      case ('Custom'):
        if (formData?.date) {
          data = formData
          data['startTime'] = new Date();
          data['endTime'] = this.setTimeStringToDateFormat(formData, 'time');
        }
        break;

      case ('Manage DND'):
        data = this.setFormDataForDND(formData);
        break;

      case ('Switch Off DND'):
        data = this.getIfPauseOrDNDNotificationEnabledByUser('DND');

      default:
        break;
    }
    return data;
  }

  async setPostData(data, formData?) {
    if (data?.notificationType) {
      let getPostData = this.setPostDataForNotification(data?.value ? data.value : data?.name ? data.name : '', formData);
      await getPostData.then(async res => {
        let finalPostData = data?.name === 'Switch Off DND' ? res : {};
        if (res && data?.name !== 'Switch Off DND') {
          finalPostData['value'] = res;
          finalPostData['option'] = formData?.['option'] ? formData['option'] : data.name;
          finalPostData['timeZone'] = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (finalPostData['value']?.startTime && finalPostData['value']?.endTime) {
            finalPostData['value'].startTime = Utility.toISOLocal(finalPostData['value'].startTime);
            finalPostData['value'].endTime = Utility.toISOLocal(finalPostData['value'].endTime);
          }
        }
        finalPostData['type'] = data.notificationType ? (data.notificationType).toUpperCase() : '';
        finalPostData['is_active'] = formData?.['is_active'] ? formData['is_active'] : res?.startTime ? true : false;
        await this.service.setPauseOrDNDNotification(finalPostData).toPromise().then(res => {
          if (data?.['successMessage']) {
            let text = ''
            if(finalPostData?.['value']?.['endTime']) {
              const endTime = new Date(finalPostData['value']['endTime']);
              const timeZone = this.getLocalTimeZone(endTime, true) ? ' ' + (this.getLocalTimeZone(endTime, true).split('M ')[1]).match(/\b(\w)/g).join('') : '';
              const time = (format(new Date(endTime), "hh:mm aaaaa'M'")).toUpperCase() + timeZone;
              text = isToday(endTime) ? time + ' today' : isTomorrow(endTime) ? time + ' tomorrow' : Utility.dateTimeFormatting([endTime]);
            }
            this.utilsService.setToasterHTML('warning', data['successMessage'] + text, 'Dismiss');
          }
          this.dataShare.setNotificationAction({ 'IsDNDEnabled': true });
        });
      });
    }
  }

  setLocalStringTime(value, key) {
    let date;
    if(value?.[key]) {
      date = new Date(this.getLocalTimeZone(Utility.toISOLocal(new Date()).split('T')[0] + 'T' + value[key]));
      return date.toLocaleString('en-US', {hour: '2-digit', minute: '2-digit'});
    }
  }

  setDataForInDNDForm(pauseOrDNDNotificationData, type) {
    if (pauseOrDNDNotificationData?.value && typeof (pauseOrDNDNotificationData.value) === 'object' && Object.keys(pauseOrDNDNotificationData).length > 0) {
      const value = pauseOrDNDNotificationData?.value ? pauseOrDNDNotificationData.value : {};
      let formData = { 'option': pauseOrDNDNotificationData['option'], 'is_active' : pauseOrDNDNotificationData['is_active']};
      switch (pauseOrDNDNotificationData.option) {
        case ('Everyday'):
        case ('Week Days'):
        case ('Week End'):
        case ('Default'):      
          formData['startTime'] = this.setLocalStringTime(value?.['monday'] ? value['monday'] : {}, 'startTime');
          formData['endTime'] = this.setLocalStringTime(value?.['monday'] ? value['monday'] : {}, 'endTime');
          break;
        case('Custom'):
           if(type.toUpperCase() === 'PAUSED') {
            formData['date'] = value?.endTime ? Utility.toISOLocal(new Date(value.endTime)).split('+')[0] + '+00:00' : '';
            formData['time'] = value?.endTime ? new Date(this.getLocalTimeZone(Utility.toISOLocal(new Date(value.endTime)))).toLocaleString('en-US', {hour: '2-digit', minute: '2-digit'}) : ''
           }  
      }
      return formData;
    }
  }

  async actionOnDropdownSelect(data) {
    if (data) {
      switch (data.type) {
        case ("setDataByAPIService"):
          this.setPostData(data)
          break;

        case ("dialogForm"):
          if (data.formData) {
            let notificationData = async () => await this.getIfPauseOrDNDNotificationEnabledByUser(data?.notificationType === 'dnd' ? 'DND' : 'PAUSED');
            notificationData().then(res => {
              if (res?.value && (typeof (res.value) === 'object' && Object.keys(res.value).length !== 0)) {
                if (data?.formData?.options) {
                  data.formData.options['formExternalData'] = this.setDataForInDNDForm(res, data.notificationType ) ? this.setDataForInDNDForm(res, data.notificationType ) : {};
                }
              }
              this.utilsService.showDialogBox(data.formData).subscribe(formData => {
                if (formData) {
                  this.setPostData(data, formData);
                }
              });
            });
          }
          break;

        case ("link"):
          if (data.link) {
            this.router.navigateByUrl(data.link);
          }
          break;

        default:
          break;

      }
    }

  }

  setPauseNotificationHTML(value) {
    let html = '';
    if (value) {
      html = `<div class="d-flex flex-row pl-4 py-2 bmc-color" style="min-height: 60px;">
                  <span class="icon3-snooze ic-20 cg-color mt-1"></span>
                  <div class="d-flex flex-column ml-2">
                  <div class="sbh-12 fw-400 pww-color">DND Mode</div>
                  <div class="sbh-10 fw-400 pww-color text-wrap">Notifications paused until ${value.map(el => ' ' + el.dateTimeText + ' (' + el.type + ')').join(',')} </div></div>
              </div>`;
    }
    return html;
  }

  setNotificationDataInDropDown(subDropDownData, htmlDropDown, length) {
    const findIndex = subDropDownData.findIndex(el => el.type === 'innerHTML');
    if(findIndex > -1) {
      length === 0 ? subDropDownData.splice(findIndex,1) : subDropDownData[findIndex] = htmlDropDown;
    } else {
      length > 0 ? subDropDownData.unshift(htmlDropDown) : '';
    }
  }

  async setDropDownData(meta, sidePaneType) {
    let dropDownData = {};
    let isPauseNotification = false;
    let isDNDNotification  = false;
    const pauseOrDNDData = async () => await this.getIfPauseOrDNDNotificationEnabledByUser();
    await pauseOrDNDData().then(async notificationData => {
      if (notificationData) {
        isPauseNotification = notificationData.findIndex(el => el.type === 'PAUSED') > -1 ? true : false;
        isDNDNotification = notificationData.findIndex(el => el.type === 'DND') > -1 ? true : false;
        dropDownData = meta?.[sidePaneType] ? meta[sidePaneType] : {};
        if(notificationData && notificationData.length >= 0) {
          const htmlDropDown = { 'type': 'innerHTML', 'innerHTML': this.setPauseNotificationHTML(notificationData) };
          const findIndex = (dropDownData?.['mainDropdown']) ? dropDownData['mainDropdown'].findIndex(el => el['name'] === 'Change Duration' || el['name'] === 'Pause Notifications')  : -1;
          if(findIndex > -1 && dropDownData?.['mainDropdown']?.[findIndex]?.['subOptions']) {
            this.setNotificationDataInDropDown(dropDownData['mainDropdown'][findIndex]['subOptions'], htmlDropDown, notificationData.length);
          }
        }
        return dropDownData;
      }
    });
    return { dropDownData: dropDownData, isPauseNotification: isPauseNotification, isDNDNotification : isDNDNotification };
  }

  checkIfTimeHasPassed(startTime, endTime) {
    if (startTime && endTime && new Date().getTime() >= new Date(startTime).getTime() && new Date().getTime() <= new Date(endTime).getTime()) {
      return new Date(endTime).toLocaleString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    }
  }

  getLocalTimeZone(time, isTimeZone?) {
    return isTimeZone ? new Date(time).toLocaleString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, timeZoneName:'long' }) : new Date(time).toLocaleString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  }

  setDataForPauseOrDND(type, preference) {
    let endTimeText;
    let startTimeText;
    if (type === 'PAUSED' && preference?.value?.['endTime'] && preference.is_active) {
      startTimeText = this.getLocalTimeZone(preference.value['startTime']);
      endTimeText = this.getLocalTimeZone(preference.value['endTime']);
    } else if (type === 'DND' && preference.is_active && preference.value && (typeof (preference.value) === 'object' && Object.keys(preference.value).length !== 0)) {
      const currentWeekDay = (format(new Date(), 'EEEE')).toLowerCase();
      if (preference.value?.[currentWeekDay]?.['endTime'] && preference.value?.[currentWeekDay]?.['startTime']) {
        startTimeText = this.getLocalTimeZone(Utility.toISOLocal(new Date()).split('T')[0] + 'T' + preference.value[currentWeekDay].startTime);
        endTimeText = this.getLocalTimeZone(Utility.toISOLocal(new Date()).split('T')[0] + 'T' + preference.value[currentWeekDay].endTime);
      }
    }
    return { startTimeText: startTimeText, endTimeText: endTimeText };
  }

  convertDateByLocalTimeZone(preferenceData) {
    const setDataByLocalTime = this.setDataForPauseOrDND(preferenceData.type, preferenceData.preference);
    const time = this.checkIfTimeHasPassed(setDataByLocalTime['startTimeText'], setDataByLocalTime['endTimeText']);
    let timeZone;
    if(time) {
      const endTime = this.getLocalTimeZone(time, true);
      timeZone = endTime ? (endTime.split('M ')[1]).match(/\b(\w)/g).join('') : '';
    }
    return {
      time: new Date(time),
      type: preferenceData.type,
      dateTimeText: time ? Utility.dateTimeFormatting([new Date(time)]).concat(timeZone ? ' ' + timeZone : '') : ''
    };
  }

  setWeeklyCustomDataForDNDForm(getDNDCustomDataMeta, pauseOrDNDNotificationData) {
    if (getDNDCustomDataMeta?.['defaultValue']) {
      if (pauseOrDNDNotificationData?.value && pauseOrDNDNotificationData?.option === 'Custom') {
        let getWeeklyData = async () => await this.setWeeklyData(pauseOrDNDNotificationData.value, true, true);
        pauseOrDNDNotificationData = getWeeklyData();
      }
      else {
        pauseOrDNDNotificationData = getDNDCustomDataMeta['defaultValue'];
      }
    }
    return pauseOrDNDNotificationData;
  }

  async getIfPauseOrDNDNotificationEnabledByUser(type?, getDNDCustomDataMeta?) {
    const userProfileDetails = JSON.parse(localStorage.getItem('userProfileDetails'));
    let params = { 'user': userProfileDetails?.['id'] ? userProfileDetails['id'] : '' };
    let pauseOrDNDNotificationData;
    await this.service.getPauseOrDNDNotification(this.service.toQueryParams(params)).toPromise().then(res => {
      if (res?.results && res.results.length > 0) {
        if (type) {
          const findIndex = res.results.findIndex(el => el.type === type);
          if (findIndex > -1 && res.results[findIndex]?.preference) {
            pauseOrDNDNotificationData = res.results[findIndex].preference;
            pauseOrDNDNotificationData = this.setWeeklyCustomDataForDNDForm(getDNDCustomDataMeta, pauseOrDNDNotificationData);
          }
        } else {
          let preferenceData = res.results.filter(el => el.preference && (typeof (el.preference) === 'object' && Object.keys(el.preference).length !== 0));
          if (preferenceData.length >= 0) {
            pauseOrDNDNotificationData = preferenceData.reverse().map(el => this.convertDateByLocalTimeZone(el)).filter(el => !isNaN(el.time));
            return pauseOrDNDNotificationData;
          }
        }
      } else {
        pauseOrDNDNotificationData = this.setWeeklyCustomDataForDNDForm(getDNDCustomDataMeta, pauseOrDNDNotificationData);
        !pauseOrDNDNotificationData ? pauseOrDNDNotificationData = [] : '';
      }
      return pauseOrDNDNotificationData;
    });
    return pauseOrDNDNotificationData;
  }

}
