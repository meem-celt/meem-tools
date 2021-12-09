import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';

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

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
    private utilService: UtilsService,
    private service: ApiService
  ) { }

  ngOnInit(): void {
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
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

  duplicateEntity() {
    let activeUrl, urlId;
    [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);

    if (activeUrl.includes('leadDetail')) {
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
            onClick: (param) => {
              this.duplicateLead(param, urlId);
            }
          }
        ]
      });
    } else {
      let formName = this.utilService.getFormNameFromUrl(activeUrl);
      this.utilService.setDuplicateEntityForm(formName, urlId ,this.leadId);
    }
  }

  duplicateLead(param, id) {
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
        this.utilService.setToast('Lead duplicated successfully', 'success');
      });
    }, () => {
      this.dataShare.closeDialogBox();
      this.utilService.setToast('Lead could not be duplicated', 'error');
    });
  }
}
