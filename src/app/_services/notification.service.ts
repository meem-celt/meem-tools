
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, addHours, toDate } from 'date-fns';
import { ApiService } from './api.service';
import { UtilsService } from './utils.service';

@Injectable({
  providedIn: 'root'
})

export class NotificationService {
  constructor(private service: ApiService,
    private router: Router,
    private utilsService: UtilsService) { }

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
    const lastday = date.getDate() - (date.getDay() - 1) + difference;
    return new Date(date.setDate(lastday));
  }

  setPostDataForNotification(value, formData?) {
    let data = { "value": {} };
    switch (value) {
      case ("1 hour"):
        data['value']['value'] = { "startTime": new Date(), "endTime": addHours(toDate(new Date()), 1) };
        break;

      case ("2 hours"):
        data['value']['value'] = { "startTime": new Date(), "endTime": addHours(toDate(new Date()), 2) };
        break;

      case ("Weekend"):
        data['value']['value'] = { "startTime": new Date(this.getWeekend(new Date(), 6).setHours(0, 0, 0)), "endTime": new Date(this.getWeekend(new Date(), 6).setHours(24, 0, 0)) };
        break

      case ("Untill Tomorrow"):
        data['value']['value'] = { "startTime": new Date(), "endTime": new Date(addDays(toDate(new Date()), 1).setHours(24, 0, 0)) };
        break;

      case ('Custom'):
      case ('Manage DND'):
        data['value']['value'] = formData ? {... formData} : {};
          break;  
      
      default:
        break;
    }
    if(value !== 'Manage DND') {
      data["value"]["option"] = value;
     // data['value']['timeZone'] = Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
    return data
  }

  async setPostData(data, isDropDownActionDone?, formData?) {
    let postData = {};
    if (data?.notificationType) {
      postData = this.setPostDataForNotification(data.value ? data.value : data.name ? data.name : '', formData);
      await this.service.setPauseOrDNDNotification(data.notificationType, postData).toPromise().then(res => {
        if (data?.['succesMessage']) {
          this.utilsService.setToasterHTML('warning', data['succesMessage'], 'Dismiss');
        }
        isDropDownActionDone = true;
        return isDropDownActionDone;
      });
    }
    return isDropDownActionDone;
  }

  async actionOnDropdownSelect(data) {
    let isDropDownActionDone;
    if (data) {
      switch (data.type) {
        case ("setDataByAPIServie"):
          let isApiExecuted = async () => this.setPostData(data, isDropDownActionDone);
          isDropDownActionDone = isApiExecuted();
          break;

        case ("dialogForm"):
          if (data.formData) {
            this.utilsService.showDialogBox(data.formData).subscribe(formData => {
              if (formData) {
                let isApiExecuted = async () => this.setPostData(data, isDropDownActionDone, formData);
                isDropDownActionDone = isApiExecuted();
              }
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
      return isDropDownActionDone;
    }

  }

  async setDropDownData(meta, sidePaneType, pauseSidePaneType) {
    let dropdownData = {};
    await this.service.getPauseOrDNDNotification('paused').toPromise().then(res => {
      if (res?.value?.value && (typeof (res.value.value) === 'object' && Object.keys(res.value.value).length !== 0)) {
        if (res?.value?.value['startTime']) {
          dropdownData = meta?.[pauseSidePaneType] ? meta[pauseSidePaneType] : {};
        } else {
          dropdownData = meta?.[sidePaneType] ? meta[sidePaneType] : {};
        }
      } else {
        dropdownData = meta?.[sidePaneType] ? meta[sidePaneType] : {};
      }
      return dropdownData;
    });
    return dropdownData;
  }

}
