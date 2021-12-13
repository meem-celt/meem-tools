import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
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
  topHalfIcons: any;
  pageComponentActions = [];
  wizardName: any;
  duplicateIcon: string;
  formName: string;
  activeUrl: string;
  urlId: string;
  icons: any;
  private routeSub: Subscription;
  pageRoute: string;
  pageId: any;


  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private pageConfig: PageComponentActionsService,
    public utilService: UtilsService,
    private formUtilService: FormUtilService
  ) {
  }

  ngOnInit(): void {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result && result.hasOwnProperty('data') && result['data'].hasOwnProperty('lead')) {
        this.leadId = result['data']['lead']['id'];
      } else if (result.hasOwnProperty('data') && result['data'].hasOwnProperty('proposal')) {
        this.leadId = result['data']['proposal']['lead']['id'];
      }
    });

    this.includeReconIconRoutes.forEach(route => {
      if (this.router.url.includes(route)) {
        this.reconIcon = true;
      }
    });
    // Enable Duplicate Entity
    this.pageConfig.getButtonConfig('topHalfIcon').subscribe(async result => {
      if (result) {
        let config = result.reverse().filter(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
        if (config) {
          this.icons = config;
        }
      }
    });
  }

  dynamicFunction(name: string) {
    this[name]();
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  reconcilePane() {

    //open recon side pane in lead and goal detail page
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

  duplicateEntity() {
        this.formUtilService.setDuplicateEntityForm(this.activeUrl, this.urlId);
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
