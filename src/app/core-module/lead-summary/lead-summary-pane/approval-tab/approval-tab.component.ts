import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-approval-tab',
  templateUrl: './approval-tab.component.html',
  styleUrls: ['./approval-tab.component.scss']
})
export class ApprovalTabComponent implements OnInit {
  @Input() leadId;
  approvalTable: Array<{}>;
  isApprovalStateOpen = {};
  approvalData;
  approverGroup;
  approverArr = [];
  initialLoad = false;
  is_no_approval_required = false;
  currentUserUsername;
  typeName = 'lead';
  confirmModalText;
  cancelText = 'Cancel';
  submitText = 'Approve';
  approverAction;
  windowWidth = window.innerWidth;

  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  constructor(private apiService: ApiService,
    private modalService: BsModalService,
    private snackbarService: SnackbarService,
    private dataShare: DataShareService,
    private utilService: UtilsService) { }

  isLeadApproving = false;

  ngOnInit(): void {
    this.approvalTable = [];
    this.apiService.getUserProfileDetails().subscribe(result => {
      if (result && result.username) {
        this.currentUserUsername = result.username;
        this.getApprovalStatus(this.leadId);
      }
    }, () => {
      this.getApprovalStatus(this.leadId);
    });
  }

  getApprovalStatus(leadId) {
    this.apiService.getApprovalStatusByLead(leadId).subscribe(res => {
      if (res) {
        this.approvalData = res;
        this.initialLoad = true;
        if (res.no_approval_required) {
          this.is_no_approval_required = true;
        }
        Object.keys(res.groups).forEach((data, index) => {
          let group = {};
          group['isApproved'] = res.groups[data]['approvalStatusForGroup'] ? true : false;
          group['isRejected'] = res.groups[data]['rejectionStatusForGroup'] ? true : false;
          group['name'] = data;
          group['approvers'] = res.groups[data].users;
          group['approvers'].forEach(res => {
            if (res['user__username'] === this.currentUserUsername) {
              group['isCurrentUser'] = true;
            }
            if (res['timestampOfAction']) {
              res = ReconReportsTimeConversion.getTimeDifference(res, res['timestampOfAction']);
            }
          });
          this.isApprovalStateOpen[index] = true;
          this.approvalTable.push(group);
        });
      }
    });
    this.apiService.getLead(this.leadId, { fields: 'approvals_dict' }).subscribe(res => {
      if (res && res['approvals_dict']) {
        this.approverArr = res['approvals_dict'];
      }
    });
  }

  toggleChevron(i, $event) {
    this.isApprovalStateOpen[i] = $event;
  }

  approveOrRejectLead() {
    if (this.approverGroup) {
      const approver = this.approverArr.filter(approver => approver.group_name === this.approverGroup);
      if (approver && approver[0].approver_id) {
        let data = {
          "approver_id": approver[0].approver_id,
        }
        if (this.approverAction === 'Approve') {
          data['approve'] = true;
        } else if (this.approverAction === 'Reject') {
          data['reject'] = true;
        }

        this.isLeadApproving = true;
        this.apiService.setApprovalStatus(this.leadId, data).subscribe(res => {
          if (res) {
            this.approvalTable = [];
            this.initialLoad = false;
            this.isLeadApproving = false;
            this.dataShare.closeDialogBox();
            this.getApprovalStatus(this.leadId);
            this.dataShare.toggleReloadDatatable(true);
            this.setToast(`${this.utilService.setClientNameConvention(this.typeName)} has been ${this.approverAction === 'Approve' ? 'approved' : 'rejected'} successfully`);
          }
        }, err => {
          this.isLeadApproving = false;
          this.dataShare.closeDialogBox();
          this.setToast(`${this.utilService.setClientNameConvention(this.typeName)} has not been ${this.approverAction === 'Approve' ? 'approved' : 'rejected'}`);
        });
      } else {
        this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' does not have approver id');
      }
    } else {
      if(this.approverAction === 'Revoke') {
        this.isLeadApproving = true;
        this.apiService.revokeLeadApprovals(this.leadId).subscribe(res => {
          if(res) {
            this.initialLoad = false;
            this.isLeadApproving = false;
            this.approvalTable = [];
            this.dataShare.closeDialogBox();
            this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has been revoked');
            this.dataShare.toggleReloadDatatable(true);
            this.getApprovalStatus(this.leadId);
          }
        }, err => {
          if(err) {
            this.isLeadApproving = false;
            this.dataShare.closeDialogBox();
            this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has not been revoked');
          }
        });
      }
    }
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  openConfirmModal(group, buttonName) {
    switch (buttonName) {
      case ('Approve'):
        this.confirmModalText = 'Are you sure you want to approve ' + this.utilService.setClientNameConvention(this.typeName) + ' and its corresponding line items?';
        this.submitText = 'Approve';
        this.approverAction = 'Approve';
        break;
      case ('Reject'):
        this.confirmModalText = 'Are you sure you want to reject ' + this.utilService.setClientNameConvention(this.typeName) + ' and its corresponding line items?';
        this.submitText = 'Reject';
        this.approverAction = 'Reject';
        break;
      case ('Revoke Approval'):
          this.confirmModalText = 'Are you sure you want to revoke approvals? This action will remove the approvals and the ' + this.utilService.setClientNameConvention(this.typeName) + ' has to be re-submitted for approvals.';
          this.submitText = 'Revoke';
          this.approverAction = 'Revoke';
          break;  
    }
    this.approverGroup = group;
    this.dataShare.showDialogBox({
      icon: 'icon2-warning',
      title: this.submitText + ' Confirmation',
      message: this.confirmModalText,
      actions: [
        {
          text: 'Cancel',
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {}
        }, {
          text: this.submitText,
          class: "btn btn-primary sbh-14 btn-lg",
          closeable: false,
          onClick: () => {
            this.approveOrRejectLead();
          }
        }
      ]
    });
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