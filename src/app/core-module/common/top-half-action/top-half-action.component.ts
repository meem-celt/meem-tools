import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';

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
        if(res['errors']) {
          console.log(res['errors'])
          this.setToast('There are multiple errors in this workflow');
        }
      }

    }, err => {});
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
