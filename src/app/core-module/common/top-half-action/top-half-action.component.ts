import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  leadId;
  reconIcon: boolean;
  enableDuplicateIcon: boolean;
  isApproval = false;
  topHalfIcons = [];
  pageRoute: string;
  pageId: any;
  activeUrl: string;
  urlId: string;
  
  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private utilService: UtilsService,
    private service: ApiService
  ) { }

  ngOnInit(): void {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result && result.hasOwnProperty('data') && result['data'].hasOwnProperty('lead')) {
        this.leadId = result['data']['lead']['id'];
      } else if (result.hasOwnProperty('data') && result['data'].hasOwnProperty('proposal')) {
        this.leadId = result['data']['proposal']['lead']['id'];
      }
    });
    this.pageConfig.getPageComponentActions().subscribe(pageComponents => {
      this.topHalfIcons = this.utilService.checkRouteToIncludeIcon(pageComponents);
    });
  }

  toggleRevenueReconcilation() {
    //open recon side pane in lead and goal detail page
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': this.activeUrl.replace('/core/', ''), 'id': this.urlId, 'paneType': DatatableConfig.REVENUEPANE });
  }

  duplicateEntity() {
    [this.pageRoute, this.pageId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);

    if (this.pageRoute.includes('leadDetail')) {
      this.dataShare.showDialogBox({
        title: "Select items to duplicate",
        formName: "leadDuplicate",
        actions: [
          {
            text: "Cancel",
            class: "btn btn-light btn-lg sbh-14 d-color mr-2",
            onClick: () => { }
          }, {
            text: "Duplicate",
            closeable: false,
            class: "btn btn-primary sbh-14 btn-lg",
            param: true,
            onClick: (param, config) => {
              this.duplicateLead(param, config, this.pageId);
            }
          }
        ]
      });
    } else {
      let formName = this.utilService.getFormNameFromUrl(this.pageRoute);
      this.utilService.setDuplicateEntityForm(formName, this.pageId ,this.leadId);
    }
  }

  duplicateLead(param, config, id) {
    let copy_depth = 0;

    if (param && param.hasOwnProperty('targeting')) {
      if (param['targeting']) {
        copy_depth = 2;
      } else {
        copy_depth = 1;
      }
    }
    
    this.service.postBaseURL('core/lead/' + id + '/copy/', { copy_depth: copy_depth }).subscribe(result => {
      this.router.navigate(['/core/leadDetail', result.id]).then(() => {
        this.dataShare.closeDialogBox();
        this.utilService.setToast(config.success_snackbar.message, 'success');
      });
    }, () => {
      this.dataShare.closeDialogBox();
      this.utilService.setToast(config.error_snackbar.message, 'success');
    });
  }
}
