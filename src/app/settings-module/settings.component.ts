import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Tab } from 'src/app/_models/tab.model';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
    private router: Router,
    private cdr: ChangeDetectorRef,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.getSettingsList();
    this.dataShare.setStickyHeaderTitle({ 'page': 'settings', 'title': this.title });
    this.dataShare.setPermission(this.userService.userProfileDetails?.is_superuser ? 'admin' : 'edit');
    this.breadcrumbService.addBreadcrumb({type: 'Settings', label: this.title, url: this.router.url });
    this.navTabReloadSubscription = this.dataShare.getNavTabReload().subscribe(result => {
      if (result) {
        this.loadTabFromSubscription(result);
      }
    });
  }

  ngAfterViewInit() {
    this.setDataTableDisplayMeta();
  }

  getSettingsList() {
    this.api.getTabConfiguration('settingsPage').subscribe(result => {
      if (result && result[0] && result[0].tab && result[0].tab.length > 0) {
        this.menu = result[0].tab;
        this.activeMenu = result[0].tab[0];
        this.cdr.detectChanges();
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

  setDataTableDisplayMeta() {
    const settingsContainer = document.getElementsByClassName("settings-container");
    if (settingsContainer.length > 0) {
      const settingRightPaneUseableHeight = settingsContainer[0].getBoundingClientRect().height - 250;
      this.height = settingRightPaneUseableHeight.toString().concat("px");
      this.limit = Math.round((settingRightPaneUseableHeight) / 40);
    }
  }

  ngOnDestroy() {
    if (this.navTabReloadSubscription) {
      this.navTabReloadSubscription.unsubscribe();
    }
  }
}
