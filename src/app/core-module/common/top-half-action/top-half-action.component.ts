import { Component, OnInit, ChangeDetectorRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subscription } from 'rxjs';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit, AfterViewInit, OnDestroy {
  reconIcon: boolean = false;
  // excludedRoutes = ['campaignDetail'];
  includeReconIconRoutes = ['leadDetail', 'goalDetail'];
  // hideIcon = false;
  pageId;
  leadId;
  enableDuplicateIcon;
  isApproval = false;
  topHalfIcons: any;
  pageComponentActions = [];
  wizardName: any;
  private routeSub: Subscription;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private utilsService: UtilsService,
    private pageConfig: PageComponentActionsService,
    public utilService: UtilsService,
    private formUtilService: FormUtilService
  ) {
    // this.excludedRoutes.forEach(route => {
    //   if (router.url.includes(route)) {
    //     this.hideIcon = true;
    //   }
    // });
  }

  ngOnInit(): void {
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
    this.pageConfig.getPageComponentActions().subscribe(pageComponents => {
      let ind = pageComponents.findIndex(el => el.name.includes("wizardName"));
      if (ind > -1) {
        this.wizardName = pageComponents[ind];
      }
      this.enableDuplicateIcon = this.utilsService.checkRouteToIncludeIcon(pageComponents, "duplicate");
    });
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  toggleRevenueReconcilation() {
    //open recon side pane in lead and goal detail page
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

  duplicateEntity() {
    let activeUrl, urlId, formName;
    [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    if (this.wizardName && this.wizardName.hasOwnProperty('name')) {
      let formDetails = JSON.parse(this.wizardName.name);
      Object.entries(formDetails['wizardName']).forEach(([key]) => {
        if (activeUrl.includes(key)) {
          formName = formDetails['wizardName'][key];
        }
      });
      if (formName) {
        this.formUtilService.setDuplicateEntityForm(formName, urlId, this.leadId);
      }
    }
  }

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }
}