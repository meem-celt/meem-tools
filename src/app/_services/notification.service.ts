
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class NotificationService {
  constructor() { }

  setTabsData(result, tabs, currentTab, clickThroughUrlConfigs, count) {
    tabs = result[0]?.tab ? result[0].tab.filter(el => el.displayName) : [];
    if (tabs.length > 0) {
      currentTab = tabs[0];
      count = (new Array(tabs.length).fill(0));
    }
    clickThroughUrlConfigs = result[0].meta?.['clickThroughUrl'] ? result[0].meta['clickThroughUrl'] : {};
    count = [];
    return {tabs : tabs, currentTab: currentTab, count : count, clickThroughUrlConfigs : clickThroughUrlConfigs};
  }

}
