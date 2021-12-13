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
  duplicateIcon: string;
  formName: string;
  activeUrl: string;
  urlId: string;
  private routeSub: Subscription;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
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
    this.pageConfig.getButtonConfig('isDuplicate').subscribe(async result => {
      if (result) {
        let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
        if (config && config['type']) {
          this.enableDuplicateIcon = true;
          this.duplicateIcon = config['icon_class'];
          this.formName = config['key'];
        }
      }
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
      if (this.formName) {
        this.formUtilService.setDuplicateEntityForm(this.formName, this.urlId);
      }
  }

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }
}