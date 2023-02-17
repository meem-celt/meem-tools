import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AppConfig } from 'src/app/app.config';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'header-tools',
  templateUrl: './tools.component.html',
  styleUrls: ['./tools.component.scss']
})
export class ToolsComponent {
  toolConfig = [];
  toolsPages = [];
  redirectURLConfig = [];
 
  constructor(private pageConfig: PageComponentActionsService,
    public router: Router,
    private formUtilService: FormUtilService,
    public config: AppConfig) {
      this.getTools();
      this.getRedirectButtonConfig();
  }


  getTools() {
    this.pageConfig.getButtonConfig('toolsSideHeader').subscribe(result => {
      if (result) {
        let buttonConfig = result.reverse();
        if (buttonConfig.length > 0) {
          this.toolConfig = buttonConfig;
          this.toolConfig.forEach(ele => {
            if (ele && ele.hasOwnProperty('redirectionURL') && ele.redirectionURL) {
              this.toolsPages.push('/' + ele.redirectionURL.split("/")[1]);
            }
          })
          console.log(this.toolConfig)
        } else {
          this.toolConfig = [];
        }
      }
    });
  }

  get toolsActive() {
    return this.toolsPages.findIndex(el => this.router.url.includes(el)) > -1;
  }

  /* To redirect to old modules from Phoenix */
  getRedirectButtonConfig() {
    this.pageConfig.getButtonConfig('redirectURL').subscribe(result => {
      if (result) {
        let buttonConfig = result.reverse();
        if (buttonConfig.length > 0) {
          this.redirectURLConfig = buttonConfig;
        } else {
          this.redirectURLConfig = [];
        }
      }
    });
  }

  openTool(config: any) {
    if (config?.type) {
      this.formUtilService.setCreateEntityForm(config, false, {}, {});
    }
  }  

}
