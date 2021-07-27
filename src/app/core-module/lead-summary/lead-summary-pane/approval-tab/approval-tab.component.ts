import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ConfirmDialog } from 'src/app/shared-module/dialog/confirm-dialog/dialog.model';
import { ConfirmDialogComponent } from 'src/app/shared-module/dialog/confirm-dialog/confirm-dialog.component';
import { DatatableConfig } from 'src/app/_config/datatable.config';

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
  dialogData = new ConfirmDialog();
  @ViewChild('dialog') confirmDialog: ConfirmDialogComponent;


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

  dialogCallBack(event) {
    if (event) {
      if (this.approverGroup) {
        const approver = this.approverArr.filter(approver => approver.group_name === this.approverGroup);
        if (approver && approver[0].approver_id) {
          let data = {
            "approver_id": approver[0].approver_id,
            "approve": true
          }
          this.isLeadApproving = true;
          this.apiService.setApprovalStatus(this.leadId, data).subscribe(res => {
            if (res) {
              this.approvalTable = [];
              this.initialLoad = false;
              this.isLeadApproving = false;
              this.getApprovalStatus(this.leadId);
              this.dataShare.toggleReloadDatatable(true);
              this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has been approved successfully');
            }
          }, err => {
            this.isLeadApproving = false;
            this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has not been approved');
          });
        } else {
          this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' does not have approver id');
        }
      }
    }
  }

  openConfirmModal(group) {
    this.approverGroup = group;
    this.dialogData.id = '';
    this.dialogData.url = '';
    this.dialogData.type = DatatableConfig.OTHERS;
    this.dialogData.message = 'Are you sure you want to approve this lead and all the line items under it?';
    this.dialogData.title = 'Approve Lead';
    this.dialogData.icon = 'icon2-warning';
    this.dialogData.cancel = 'Cancel';
    this.dialogData.button = 'Approve';
    this.confirmDialog.openDialog();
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