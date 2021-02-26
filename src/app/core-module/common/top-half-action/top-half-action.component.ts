import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ErrorHandlingService } from 'src/app/errors-handler/errors-handler/service/error-handling.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  reconIcon: boolean = false;
  excludedRoutes = ['campaignDetail'];
  includeReconIconRoutes = ['leadDetail','goalDetail'];
  hideIcon = false;
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  isApproval = false;
  pageId;
  isSubmittingForApprovals = false;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private api: ApiService,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private errorsHandling : ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
  ) {
   this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });

    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    });

    this.includeReconIconRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.reconIcon = true;
      }
      if(route === 'leadDetail') {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const isApproval = result.findIndex(el => el.name === "submitForApprovals");
          if(isApproval > -1) {
            this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
              if(result) {
                 this.isApproval = result > 0 ? true : false;
              }
            }, err => {
              this.isApproval = true;
            });
          } else {
            this.isApproval = false;
          }
       }, (error) => {
        this.isApproval = false;
       });
      }
    });
  }

  ngOnInit(): void {
  }

  toggleRevenueReconcilation() {
    //open recon side pane in lead and goal detail page
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }


  submitApprovalForLead() {
    this.isSubmittingForApprovals = true;
    this.api.submitApprovalForLead(this.pageId, {"lead_id":this.pageId}).subscribe(res => {
      if(res) {
        this.isSubmittingForApprovals = false;
        this.modalService.hide(22);
        if(res['errors'] && res['warnings']) {
          if(res['errors'].length > 0) {
            this.setErrors(res,'errors');
            if(res['errors'].length === 1) {
              this.setToast('There is one error in this workflow');
            } else {
              this.setToast('There are multiple errors in this workflow');
            }
          }
          if(res['warnings'].length > 0) {
            this.setErrors(res,'warnings');
            if(res['warnings'].length === 1) {
              this.setToast('There is one warning in this workflow');
            } else {
              this.setToast('There are multiple warnings in this workflow');
            }
          }
          if(res['errors'].length === 0 && res['warnings'].length === 0) {
            this.checkIfLeadHasError();
            this.setToast('Lead has been submitted for approvals successfully');
            setTimeout(res => {
              if(res['deal_id']) {
                window.open('/oms/deal-read/' + res['deal_id'], '_blank');
             }
            },2000)
          }   
        }
      }
    }, err => {
      if(err) {
        this.isSubmittingForApprovals = false;
        this.modalService.hide(22);
        this.setToast('Lead has not been submitted for approvals');
      }
    });
  }
   

  setErrors(res,type) {
    this.api.getLeadCaptionData(this.pageId).subscribe(result => {
      if(result) {
        let data ={
          "name": "bnjng bnkjlcvfgbhnjmkvbhnjfvgbhnjdcfvgbhn", 
          "type": 'lead', 
           "id": result.id, "errorsCount": res[type].length, "lastModified": new Date(), "errorDetails": res[type],
           "url" : "core/leadDetail/" + result.id
        }
        this.errorsHandling.add(data);
      }
    });
  }

  checkIfLeadHasError() {
    let errorsTable = JSON.parse(localStorage.getItem('errorTable'));
    if(errorsTable) {
      let isFound = errorsTable.findIndex( el => (el.id).toString() === this.pageId.toString());
      if(isFound > -1) {
         this.errorsHandling.remove(this.pageId);
      }
    }
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  openConfirmModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }
 
  setToast(msg) {
    this.snackbarService.add({
      msg: msg,
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();
          }
        }],
      timeout: 2000
    });
  }
}
