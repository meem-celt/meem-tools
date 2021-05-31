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
  isToBeApprove = false;
  pageId;
  isLeadApprovalSubmit = false;
  confirmModalText;
  approverId;
  buttonText;
  isSubmitToCreateDeal = false;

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
            this.isSubmitToCreateDeal = false;
            const isCheckTypeForApprovals = result.findIndex(el => el.name.includes("isCheckTypeForApprovals"));
            if (isCheckTypeForApprovals > -1) {
              let params = {};
              if(result[isCheckTypeForApprovals] && result[isCheckTypeForApprovals].name) {
                params = {"lineitem_type__in" : result[isCheckTypeForApprovals].name.split('=')[1]};
              }
              this.api.getLineItemnCountByLeadIdAndType(this.pageId, this.api.toQueryParams(params)).subscribe(result => {
                if (result) {
                  this.isApproval = result > 0 ? true : false;
                  this.buttonText = 'Submit For Approval';
                  this.confirmModalText = 'Are you sure you want to submit the lead and all the line items under it for approval?';
                }
              }, err => {
                this.isApproval = false;
              });
            } else {
              this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
                if (result) {
                  this.isApproval = result > 0 ? true : false;
                  this.buttonText = 'Submit For Approval';
                  this.confirmModalText = 'Are you sure you want to submit the lead and all the line items under it for approval?';
                }
              }, err => {
                this.isApproval = false;
              });
            }            
          } else {
            //this.isToBeApprove = false;
            // this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
            //   if(result > 0) {
            //     this.api.getApprovalByLead(this.pageId).subscribe(approvalData => {
            //         if(approvalData && approvalData.approvals_dict) {
            //           if(!approvalData.approvals_dict.hasApproved && approvalData.approvals_dict.canApprove) {
            //               this.isToBeApprove = true;
            //               this.leadApprovalText = 'Approve';
            //               this.confirmModalText = 'Are you sure you want to approve the lead and all the line items under it?';
            //               this.approverId =  approvalData.approvals_dict.approver_id;
            //           } else {
            //             this.isToBeApprove = false;
            //           }
            //         }
            //     }, err => {
            //       this.isToBeApprove = false;
            //     });
            //   } else {
            //     this.isToBeApprove = false;
            //   }
            // }, err => {
            //   this.isToBeApprove = false;
            // });
            this.isApproval = true;
            this.isSubmitToCreateDeal = true;
            this.buttonText = 'Submit';
            this.confirmModalText = 'Are you sure you want to submit the lead and all the line items under it for approval?';
          }
       }, (error) => {
        this.isApproval = false;
        this.isToBeApprove = false;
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
    this.isLeadApprovalSubmit = true;
    this.api.submitApprovalForLead(this.pageId, {"lead_id":this.pageId}).subscribe(res => {
      if(res) {
        this.isLeadApprovalSubmit = false;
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
          }
        }
      }
    }, err => {
      if(err) {
        this.isLeadApprovalSubmit = false;
        this.isToBeApprove = false;
        this.modalService.hide(22);
        this.setToast('Lead has not been submitted for approvals');
      }
    });
  }

  approveLead() {
    if(this.approverId) {
      this.isLeadApprovalSubmit = true;
      let data = {
        "approver_id":  this.approverId,
        "approve": true
      }
      this.api.setApprovalStatus(this.pageId,data).subscribe(res => {
        if(res) {
          this.isLeadApprovalSubmit = false;
          this.modalService.hide(22);
          this.setToast('Lead has been approved succesfully');
        }
      }, err => {
        this.isLeadApprovalSubmit = false;
        this.modalService.hide(22);
        this.setToast('Lead has not been approved');
      });
    }
  }
   

  setErrors(res,type) {
    this.api.getLeadCaptionData(this.pageId).subscribe(result => {
      if(result) {
        let data ={
          "name": result.name, 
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