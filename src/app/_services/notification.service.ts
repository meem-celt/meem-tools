
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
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

  actionOnDropdownSelect(value) {
    const data = {'value' : ""};
    if (value) {
      switch (value.type) {
        case ("api"):
          data['value'] = value?.value ? value.value : '';
          this.service.setPauseOrDNDNotification('pause', data).subscribe(res => {
            console.log(res);
          });
          break;

        case ("form"):
          if (value.formData) {
            this.utilsService.showDialogBox(value.formData).subscribe(res => {
              if (res) {
                console.log(res)
              }
            });
          }
          break;

        case ("link"):
          if (value.link) {
            this.router.navigateByUrl(value.link);
          }
          break;

        default:
          break;


      }
    }
  }

}
