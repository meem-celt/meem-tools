import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Tab } from 'src/app/shared-module/_model/tab.model';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  host: {
    class:'d-flex container-fluid'
  }
})
export class SettingsComponent implements OnInit, AfterViewInit {
  
  title = 'Settings';
  tabType = "organizationLogo";
  height = '600px';
  limit = 14;
  menu: Tab[];
  activeMenu: any;
  navTabReloadSubscription: any;

  constructor(
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getSettingsList();
    this.dataShare.setStickyHeaderTitle({ 'page': 'settings', 'title': this.title });
    this.dataShare.setPermission('admin');
    this.breadcrumbService.addBreadcrumb({type: 'Settings', label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.background = 'linear-gradient(180deg, #1a1c2a 40%, #dfdfe6 40%)';
    document.documentElement.style.setProperty('--backgroundImageHeight', "50%");
    this.navTabReloadSubscription = this.dataShare.getNavTabReload().subscribe(result => {
      if (result) {
        this.loadTabFromSubscription(result);
      }
    });
  }

  getSettingsList() {
    this.api.getTabConfiguration('settingsPage').subscribe(result => {
      if (result && result[0] && result[0].tab && result[0].tab.length > 0) {
        this.menu = result[0].tab;
        this.activeMenu = result[0].tab[0];
      }
    });
  }

  loadTabFromSubscription(result) {
    if (this.menu) {
      this.activeMenu = this.menu.find(item => item.displayName ? item.displayName === result : item.name === result);
    } else {
      setTimeout(() => {
        this.loadTabFromSubscription(result);
      }, 100);
    }
  }

  ngAfterViewInit() {
    this.setDataTableDisplayMeta();
  }

  ngOnDestroy() {
    document.getElementsByTagName('body')[0].style.removeProperty('background');
    if (this.navTabReloadSubscription) {
      this.navTabReloadSubscription.unsubscribe();
    }
  }

  setDataTableDisplayMeta() {
    const settingsContainer = document.getElementsByClassName("settings-container");
    if (settingsContainer.length > 0) {
      const settingRightPaneUseableHeight = settingsContainer[0].getBoundingClientRect().height - 250;
      this.height = settingRightPaneUseableHeight.toString().concat("px");
      this.limit = Math.round((settingRightPaneUseableHeight) / 40);
    }
  }

}
