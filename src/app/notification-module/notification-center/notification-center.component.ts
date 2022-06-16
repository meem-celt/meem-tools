import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NotificationService } from 'src/app/_services/notification.service';

@Component({
  selector: 'app-notification-center',
  templateUrl: './notification-center.component.html',
  styleUrls: ['./notification-center.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class NotificationCenterComponent implements OnInit {
  title = 'Notification Center';
  tabs = [];
  count = [];
  ui_element = DatatableConfig.NOTIFICATIONSPANE;
  currentTab;
  clickThroughUrlConfigs = {};
  constructor(private dataShare: DataShareService, 
    private router: Router, 
    private breadcrumbService: BreadcrumbService,
    private notificationService: NotificationService,
    private service:ApiService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'notificationCenter', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#181A27,#181A27)';
    this.getTabsConfig();
  }

  getTabsConfig() {
    this.service.getTabConfiguration(this.ui_element).subscribe(res => {
      if (res) {
          const data = this.notificationService.setTabsData(res, this.tabs, this.currentTab, this.clickThroughUrlConfigs, this.count);
          this.tabs = data['tabs'];
          this.currentTab = data['currentTab'];
          this.clickThroughUrlConfigs = data['clickThroughUrlConfigs'];
          this.count = data['count'];
      }
    });
  }

}
