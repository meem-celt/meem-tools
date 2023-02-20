import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppConfig } from 'src/app/app.config';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'header-tools',
  templateUrl: './tools.component.html',
  styleUrls: ['./tools.component.scss']
})
export class ToolsComponent implements OnInit {
  toolConfig = [];
  redirectURLConfig = [];
 
  constructor(private pageConfig: PageComponentActionsService, public router: Router,
    private formUtilService: FormUtilService, public config: AppConfig) { }

  ngOnInit(): void {
    this.getButtonConfig('toolsSideHeader', 'toolConfig');
    this.getButtonConfig('redirectURL', 'redirectURLConfig');
  }


  getButtonConfig(identifier: string, variable: string) {
    this.pageConfig.getButtonConfig(identifier).subscribe(result => {
      if (result?.length) {
        this[variable] = result.reverse();
      } else {
        this[variable] = [];
      }
    });
  }

  openTool(config: any) {
    if (config?.type) {
      this.formUtilService.setCreateEntityForm(config, false, {}, {});
    }
  }  

  get toolsActive() {
    return this.router.url.includes('tools');
  }
}
