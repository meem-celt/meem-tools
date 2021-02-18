import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router, NavigationStart, NavigationEnd } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BsModalService } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  reconIcon: boolean = false;
  excludedRoutes = ['campaignDetail'];
  includeReconIconRoutes = ['leadDetail','goalDetail'];
  hideIcon = false;
  isApproval = false;
  isSalesPerson;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService
  ) {
    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    });

    this.includeReconIconRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.reconIcon = true;
        if(route === 'leadDetail') {
          this.isApproval = true;
        }
      }
    });

    this.dataShare.getUserDesignation().subscribe(res => {
      if(res === 'Salesperson') {
        this.isSalesPerson = true;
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

  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  openConfirmModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }
}
