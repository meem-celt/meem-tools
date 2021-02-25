import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ErrorHandlingService } from 'src/app/errors-handler/errors-handler/service/error-handling.service';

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
  isSalesPerson;
  pageId

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private api: ApiService,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private errorsHandling : ErrorHandlingService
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
        this.isApproval = true;
      }

      // this.dataShare.getUserDesignation().subscribe(res => {
      //   if(res === 'Salesperson') {
      //     this.isSalesPerson = true;
      //   }
    });
  }

  ngOnInit(): void {
    this.isSalesPerson = true;
  }

  toggleRevenueReconcilation() {
    //open recon side pane in lead and goal detail page
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }


  submitApprovalForLead() {
    this.api.submitApprovalForLead(this.pageId).subscribe(res => {
      if(res) {
        this.modalService.hide(22);
        if(res['errors'] && res['warnings']) {
          if(res['errors'].length > 0) {
            this.setErrors(res,'errors');
            this.setToast('There are multiple errors in this workflow');
          }
          if(res['warnings'].length > 0) {
            this.setErrors(res,'warnings');
            this.setToast('There are multiple warnings in this workflow');
          }
          if(res['errors'].length === 0 && res['warnings'].length === 0) {
            this.checkIfLeadHasError();
            this.setToast('Lead has been submitted for approvals successfully');
          }   
        }
      }
    }, err => {});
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
