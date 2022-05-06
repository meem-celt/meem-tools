import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { Utility } from 'src/app/_helper/utils';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  topHalfIcons: any;
  activeUrl: string;
  urlId: string;
  icons: any;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService,
    private mixpanelService: MixpanelService,
    private api: ApiService
  ) { }

  ngOnInit(): void {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    
    this.pageConfig.getButtonConfig('topHalfIcon').subscribe(async result => {
      if (result) {
        let config = result.reverse().filter(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
        if (config) {
          this.icons = config;

          this.icons.forEach(async (icon, index) => {
            let disabled = false;
        
            if (icon.meta && icon.meta['checkIfButtonDisabled']) {
              let checkIfButtonDisabled = icon.meta['checkIfButtonDisabled'].find(el => el.route == this.activeUrl);

              if (checkIfButtonDisabled) {
                await this.api.getBaseURL(checkIfButtonDisabled['url'] + this.urlId).toPromise().then(res => {
                  if (res && res.results && res.results.length > 0) {
                    disabled = true;
                  }
                });
              }
            }
        
            this.icons[index]['disabled'] = disabled;
          });
        }
      }
    });
  }

  reconcilePane() {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': this.activeUrl.replace('/core/', ''), 'id': this.urlId, 'paneType': DatatableConfig.REVENUEPANE });
  }
  
  dynamicFunction(name: string, formName: string) {
    this[name]();
    this.mixpanelEvent(formName);
  }

  duplicateEntity() {
    this.formUtilService.setDuplicateEntityForm(this.activeUrl, this.urlId);
  }

  // Function for Mixpanel Tracking
  mixpanelEvent(action: string) {
    this.mixpanelService.detailPageActionEvent(action, this.urlId);
  }
}
