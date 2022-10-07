import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { Utility } from 'src/app/_helper/utils';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { firstValueFrom } from 'rxjs';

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
  show: boolean = false;
  topHalfActionsConfig: any;
  topHalfActions= [];
  currentPageDetails: any;
  user_allowed_to_reattribute: boolean = false;
  permission: string;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService,
    private mixpanelService: MixpanelService,
    private cdr: ChangeDetectorRef,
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
                await firstValueFrom(this.api.getBaseURL(checkIfButtonDisabled['url'] + this.urlId)).then(res => {
                  if (res && res.results && res.results.length > 0) {
                    disabled = true;
                  }
                });
              }
            }
        
            this.icons[index]['disabled'] = disabled;
          });
          this.cdr.detectChanges();
        }
      }
    });
    this.dataShare.getPermission().subscribe(permission=>{
      permission ? this.permission = permission : '';
    })
    this.getTopHalfActions();
    this.getCurrentPageDetails();
  }

  getCurrentPageDetails() {
    this.dataShare.getStickyHeaderTitle().subscribe((result: any) => {
      if (Object.keys(result).length > 0) {
        this.currentPageDetails = result;
      }
    });
  }
  
  getTopHalfActions() {
    //Add dropdown option with the UI element name of addbutton_config_key_addbutton_config_name, addbutton_config_key will be common for all top-half-actions.
    this.pageConfig.getButtonConfig('top-half-actions').subscribe((button: any) => {
      if (button) {
        let config = button.reverse().filter(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
        if (config.length > 0) {
          this.topHalfActionsConfig = config[0];
          config.forEach(action => {
            if (action?.meta?.dropDownFields) {
              this.api.getDropdownOptions(action.meta['dropDownFields'], 'uiElement__name='+ action.key + '_' + action.name).subscribe(ele => {
                if (ele.length > 0) {
                  ele[0]['formName'] = action.formName;
                  this.topHalfActions.push(ele[0]);
                  this.topHalfActions.sort((a, b) => a.orderingNumber - b.orderingNumber);
                }
              })
            }
          });
        }
      }
    });
  }


  reconcilePane() {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': this.activeUrl.replace('/core/', ''), 'id': this.urlId, 'paneType': DatatableConfig.REVENUEPANE });
  }

  permissions(options) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.PERMISSIONS, 'page': this.activeUrl.replace('/core/', ''), 'formName': options.formName, 'expandSidePane': true, 'data': this.currentPageDetails.data, 'permission':this.permission });
  }

  reattribute(options) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': this.activeUrl.replace('/core/', ''), 'formName': options.formName, 'paneType': DatatableConfig.REATTRIBUTE, 'expandSidePane': true, 'data': this.currentPageDetails.data, 'permission':this.permission, 'confirmOnClose':true });
  }

  dynamicFunction(name: string, formName?: string, options?: any) {
    options ? this[name](options) : this[name]();
    formName ? this.mixpanelEvent(formName) : '';
  }

  duplicateEntity() {
    this.formUtilService.setDuplicateEntityForm(this.activeUrl, this.urlId);
  }

  // Function for Mixpanel Tracking
  mixpanelEvent(action: string) {
    this.mixpanelService.detailPageActionEvent(action, this.urlId);
  }
}
