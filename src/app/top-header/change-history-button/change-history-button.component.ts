import { Component, OnInit } from '@angular/core';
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
  global: boolean = false;
  checkForGlobal: boolean = false;
  enableButton: boolean = false;
  buttonConfig = 'changeHistory';
  toolTip: string;
  constructor(private router: Router,
    private dataShare: DataShareService,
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
    this.dataShare.toggleCommonSidePaneState({ isOpened: true, activeURL: this.router.url, button: this.buttonConfig, globalUrl: this.global, paneType: 'HitoryPane' });
  }

  toggleHistoryButton() {
    this.pageConfig.getButtonConfig(this.buttonConfig).subscribe(async result => {
      let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
      if (config && config.type) {
        this.toolTip = config.name;
        if (result.length > 0 && result[0]['meta'].hasOwnProperty('globalUrl')) {
          result[0]['meta']['globalUrl'].forEach((element: any) => {
            if (element === this.activeUrl) {
              this.checkForGlobal = true;
            }
          });
          if (this.checkForGlobal) {
            this.global = true;
            this.checkForGlobal = false;
          } else {
            this.global = false;
          }
        }
        this.enableButton = true;
      } else {
        this.enableButton = false;
      }
    })
  }
}
