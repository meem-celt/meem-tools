import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-change-history-button',
  templateUrl: './change-history-button.component.html'
})
export class ChangeHistoryButtonComponent implements OnInit {
  activeUrl: any;
  id: any;
  checkForGlobal: boolean = false;
  enableButton: boolean = false;
  buttonConfig = 'changeHistory';
  toolTip: string;
  config: any;

  constructor(private router: Router,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private pageConfig: PageComponentActionsService) {
    this.router.events.forEach((event: any) => {
      if (event instanceof NavigationEnd) {
        [this.activeUrl, this.id] = Utility.getIdAndUrl(event.url.split("?")[0]);
        this.toggleHistoryButton();
      }
    });
  }

  ngOnInit(): void {
    [this.activeUrl, this.id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    this.toggleHistoryButton();
  }

  openHistoryPane() {
    this.dataShare.toggleCommonSidePaneState({ isOpened: true, activeURL: this.router.url, config: this.config, paneType: 'HistoryPane',globalName:"Change history" });
  }

  toggleHistoryButton() {
    this.pageConfig.getButtonConfig(this.buttonConfig).subscribe(async result => {
      let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
      if (config && config.type) {
        this.config = config;
        this.toolTip = config.name;
        this.enableButton = true;
      } else {
        this.enableButton = false;
      }
      this.cdr.detectChanges();
    });
  }
}
