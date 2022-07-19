
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, addHours, format, toDate } from 'date-fns';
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
    private dataShare:DataShareService) { }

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
      return 'javascript:;'
    }
  }

  setMArkAsReadBeforeNavigation(url, notification, key) {
    if (url && url !== 'javascript:;' && notification?.[key]) {
      this.service.markNotificationAsRead(notification[key], { 'is_read': true }).subscribe(res => {
        if (res) {
          this.router.navigateByUrl(url);
        }
      }, err => {
        this.router.navigateByUrl(url);
      });
    }
  }

  getWeekend(date, difference: number) {
    const lastDay = date.getDate() - (date.getDay() - 1) + difference;
    return new Date(date.setDate(lastDay));
  }

  async setWeeklyData(formData, isCustom = false) {
    let dayOfWeekMapping = {};
    await this.service.getWeekDays().toPromise().then(async result => {
      if (result) {
        await result.forEach((el,index) => {
          if(isCustom) {
            dayOfWeekMapping[(el.name).toLowerCase()] = formData[index];
          } else {
            dayOfWeekMapping[(el.name).toLowerCase()] = {
              "day": el.name,
              "is_active": formData['option'] === 'Week Days' && (el['name'].toLowerCase() !== 'saturday' && el.name.toLowerCase() !== 'sunday') ? false : true,
              "startTime": formData?.startTime ? formData.startTime : "",
              "endTime": formData?.endTime ? formData.endTime : ""
            };
          }
        });
      }
    });
    return dayOfWeekMapping;
  }

  setFormDataForDND(formData) {
    let weekData;
    if (formData?.['option']) {
      switch (formData['option']) {
        case ('Everyday'):
        case ('Week Days'):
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
        data = { "startTime": new Date(this.getWeekend(new Date(), 6).setHours(0, 0, 0)), "endTime": new Date(this.getWeekend(new Date(), 6).setHours(24, 0, 0)) };
        break

      case ("Until Tomorrow"):
        data = { "startTime": new Date(), "endTime": new Date(addDays(toDate(new Date()), 1).setHours(24, 0, 0)) };
        break;

      case ('Custom'):
        if (formData?.date) {
          data = formData
          const hr = Number(formData.time.slice(0, formData.time.indexOf(':')));
          const min = Number(formData.time.slice(formData.time.indexOf(':') + 1, formData.time.indexOf(' ')));
          if (!isNaN(hr) && !isNaN(min)) {
            data = { "startTime": new Date().toISOString(), 'endTime': new Date(new Date(formData.date).setHours(formData.time.includes('PM') && hr !== 12 ? hr + 12 : hr === 12 && formData.time.includes('AM') ? 0 : hr, min, 0)).toISOString() };     
          }
        }
        break;

      case ('Manage DND'):
        data = this.setFormDataForDND(formData);
        break;

      default:
        break;
    }
    return data
  }

  async setPostData(data, formData?) {
    if (data?.notificationType) {
      let getPostData = this.setPostDataForNotification(data?.value ? data.value : data?.name ? data.name : '', formData);
      await getPostData.then(async res => {
        data['value'] = data?.['value'] ? data['value'] : {};
        let finalPostData = { "value": { value: res ? res : {} } };
        finalPostData["value"]["option"] = formData?.['option'] ? formData['option'] : data.name;
        finalPostData['value']['timeZone'] = Intl.DateTimeFormat().resolvedOptions().timeZone;
        formData ? finalPostData["value"]["formData"] = formData  : '';
        await this.service.setPauseOrDNDNotification(data.notificationType, finalPostData).toPromise().then(res => {
          if (data?.['successMessage']) {
            this.utilsService.setToasterHTML('warning', data['successMessage'], 'Dismiss');
          }
          this.dataShare.setPauseNotification(true);
        });
      });
    }
  }

  async actionOnDropdownSelect(data) {
    if (data) {
      switch (data.type) {
        case ("setDataByAPIService"):
          this.setPostData(data);
          break;

        case ("dialogForm"):
          if (data.formData) {
            let notificationData = async () => await this.getNotificationData(data?.notificationType === 'dnd' ? 'dnd' : 'paused');
            notificationData().then(res => {
              if (res?.value && (typeof (res.value) === 'object' && Object.keys(res.value).length !== 0)) {
                if(data?.formData?.options) {
                  data.formData.options['formExternalData'] =  res?.formData ? res.formData : {};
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
                  <span class="icon3-info notifications ic-20 cg-color"></span>
                  <div class="d-flex flex-column">
                  <div class="sbh-12 fw-400 pww-color">DND Mode</div>
                  <div class="sbh-10 fw-400 pww-color text-wrap">Notifications paused until ${format(new Date(value), "dd MMM ' ''").concat(format(new Date(value), 'yy')).concat(format(new Date(value), ' hh:mm aa'))} </div></div>
              </div>`;
    }
    return html;
  }

  setNotificationDataInDropDown(subDropDownData, htmlDropDown) {
    const findIndex = subDropDownData.findIndex(el => el.type === 'innerHTML');
    findIndex > -1 ? subDropDownData[findIndex] = htmlDropDown : subDropDownData.unshift(htmlDropDown);
  }

  resumeNotifications() {
    let resumeNotification = {
      "type":"setDataByAPIService",
      "notificationType":"paused"
    }
    this.actionOnDropdownSelect(resumeNotification);
  }

  async setDropDownData(meta, sidePaneType, pauseSidePaneType) {
    let dropDownData = {};
    let isPauseNotification = false;
    await this.service.getPauseOrDNDNotification('paused').toPromise().then(res => {
      if (res?.value?.value && (typeof (res.value.value) === 'object' && Object.keys(res.value.value).length !== 0)) {
        if (res?.value?.value['startTime']) {
          isPauseNotification = true;
          dropDownData = meta?.[pauseSidePaneType] ? meta[pauseSidePaneType] : {};
          const endTime = new Date(res.value.value['endTime']);
          if (new Date().getTime() - new Date(endTime).getTime() < 0) { 
            const pauseNotificationValue = new Date(endTime).toLocaleString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
            const htmlDropDown = { 'type': 'innerHTML', 'innerHTML': this.setPauseNotificationHTML(pauseNotificationValue) };
            let subDropDownData = !pauseSidePaneType.includes('CenterTab') && (dropDownData?.['mainDropdown']?.[0]?.['subOptions']) ? dropDownData['mainDropdown'][0]['subOptions'] : (dropDownData?.['mainDropdown']?.[1]?.['subOptions']) ? dropDownData['mainDropdown'][1]['subOptions'] : [];
            this.setNotificationDataInDropDown(subDropDownData, htmlDropDown);
          } else {
            // Resume notifications, if pause notification time has passed
            this.resumeNotifications();
            dropDownData = meta?.[sidePaneType] ? meta[sidePaneType] : {};
          }
        } else {
          dropDownData = meta?.[sidePaneType] ? meta[sidePaneType] : {};
        }
      } else {
        dropDownData = meta?.[sidePaneType] ? meta[sidePaneType] : {};
      }
    });
    return { dropDownData: dropDownData, isPauseNotification: isPauseNotification };
  }

  async setPauseNotificationText() {
    let pauseNotificationValue;
    await this.service.getPauseOrDNDNotification('paused').toPromise().then(res => {
      if (res?.value?.value && (typeof (res.value.value) === 'object' && res.value.value?.['endTime'])) {
        let endTime = new Date(res.value.value['endTime']);
        if (new Date().getTime() - new Date(endTime).getTime() < 0) {
          pauseNotificationValue = new Date(endTime).toLocaleString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
          return pauseNotificationValue;
        } else {
          // Resume notifications, if pause notification time has passed
          this.resumeNotifications();
        }
      }
    });
    return pauseNotificationValue;
  }

  async getNotificationData(type) {
    let notificationValue;
    await this.service.getPauseOrDNDNotification(type).toPromise().then(res => {
      notificationValue = res['value'] ? res['value'] : {};
      return notificationValue;
    });
    return notificationValue;
  }
}
