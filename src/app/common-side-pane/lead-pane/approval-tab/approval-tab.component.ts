import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-approval-tab',
  templateUrl: './approval-tab.component.html',
  styleUrls: ['./approval-tab.component.scss']
})
export class ApprovalTabComponent implements OnInit {
  @Output() outputData = new EventEmitter<any>();
  @Input() id: number;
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
  title: string;
  buttonConfig: any;
  approverAction;
  permission: string;
  isLeadApproving = false;

  constructor(private service: ApiService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService) { }

  ngOnInit(): void {
    this.approvalTable = [];
    let userDetails = JSON.parse(localStorage.getItem('userProfileDetails'));
    this.currentUserUsername = userDetails.username;
    this.service.getLead(this.id, { fields: 'name,current_user_permission,approvals_dict' }).subscribe(result => {
      this.permission = result['current_user_permission'];
      this.approverArr = result['approvals_dict'];
      this.getApprovalStatus(result);
    });
    this.getTabConfig();
  }

  getTabConfig() {
    this.service.getWidgetTabConfigurations('approvalTab').subscribe(element => {
      if (element && element.results && element.results.length > 0 && element.results[0].meta) {
       this.buttonConfig =  element.results[0].meta;
      }
    });
  }

  getApprovalStatus(result?: any) {
    this.service.getApprovalStatusByLead(this.id).subscribe(res => {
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
          if (res.groups[data].hasOwnProperty('comment_dict') && Object.keys(res.groups[data]['comment_dict']).length > 0) {
            if ((res.groups[data]['comment_dict']['tag'] == 'Rejected' && group['isRejected']) || (res.groups[data]['comment_dict']['tag'] == 'Approved' && group['isApproved'])) {
              let index = res.groups[data].users.findIndex(ele => ele.user__username == res.groups[data]['comment_dict']['user_email']);
              if (index >= 0) {
                group['comment'] = res.groups[data]['comment_dict'];
              } else {
                if (res.groups[data]['comment_dict']['user'] = "Voiro Admin") {
                  group['comment'] = res.groups[data]['comment_dict'];
                  group['comment']['user_email'] = "voiroadmin"
                }
              }
            }
          }
          group['approvers'] = res.groups[data].users;
          group['approvers'].forEach(res => {
            if(res) {
              if (res['user__username'] === this.currentUserUsername) {
                group['isCurrentUser'] = true;
              }
              if(res['hasApproved'] || res['hasRejected']) {
                group['approverOrRejector'] = res['user__name'] ? res['user__name'] : res['user__username'] ? res['user__username'] : '-';
              }
              if (res['timestampOfAction']) {
                group['timestampOfAction'] = res['timestampOfAction'];
                res = ReconReportsTimeConversion.getTimeDifference(res, res['timestampOfAction']);
              }
            }
          });
          this.isApprovalStateOpen[index] = true;
          this.approvalTable.push(group);
        });
      }
      if (result) {
        this.outputData.emit(result);
      }
    });
  }

  toggleChevron(i, $event) {
    this.isApprovalStateOpen[i] = $event;
  }

  async approveOrRejectLead(appendData?:any) {
    if (this.approverGroup) {
      const approver = this.approverArr.filter(approver => approver.group_name === this.approverGroup);
      if (approver && approver[0].approver_id) {
        let data = {
          "approver_id": approver[0].approver_id,
        }
        if (appendData) {
          data['comment'] = appendData.comments || '';
        }
        if (this.approverAction === 'Approve') {
          data['approve'] = true;
        } else if (this.approverAction === 'Reject') {
          data['reject'] = true;
        }

        this.isLeadApproving = true;
        this.service.setApprovalStatus(this.id, data).subscribe({ next: async res => {
          if (res) {
            this.approvalTable = [];
            this.initialLoad = false;
            this.isLeadApproving = false;
            this.dataShare.closeDialogBox();
            this.getApprovalStatus();
            this.dataShare.setPageReload(true);
            this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has been ' + (this.approverAction === 'Approve' ? 'approved' : 'rejected') + ' successfully','success');
            this.mixpanelWidgetEvent(true, ['NA']);
          }
        }, error: async err => {
          this.isLeadApproving = false;
          this.dataShare.closeDialogBox();
          this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has not been ' + (this.approverAction === 'Approve' ? 'approved' : 'rejected'),'error');
          this.mixpanelWidgetEvent(false, this.utilService.errorToList(err['error']));
        }});
      } else {
        this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' does not have approver id','error');
      }
    } else {
      if(this.approverAction === 'Revoke') {
        this.isLeadApproving = true;
        this.service.revokeLeadApprovals(this.id).subscribe({ next: async res => {
          if(res) {
            this.initialLoad = false;
            this.isLeadApproving = false;
            this.approvalTable = [];
            this.dataShare.closeDialogBox();
            this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has been revoked', 'success');
            this.dataShare.setPageReload(true);
            this.getApprovalStatus();
            this.dataShare.setApprovalRequiredStatus(true);
            this.mixpanelWidgetEvent(true, ['NA']);
          }
        }, error: async err => {
          if(err) {
            this.isLeadApproving = false;
            this.dataShare.closeDialogBox();
            this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has not been revoked', 'error');
            this.mixpanelWidgetEvent(false, this.utilService.errorToList(err['error']));
          }
        }});
      }
    }
  }

  async openConfirmModal(group: string, buttonName: string, event?: any) {
    let enableComments = false, form: any;
    switch (buttonName) {
      case ('Approve'):
        this.confirmModalText = 'Are you sure you want to approve ' + await this.utilService.setClientNameConvention(this.typeName) + ' and its corresponding line items?';
        this.submitText = 'Approve';
        this.title = 'Approval';
        this.approverAction = 'Approve';
        break;
      case ('Reject'):
        this.confirmModalText = 'Are you sure you want to reject ' + await this.utilService.setClientNameConvention(this.typeName) + ' and its corresponding line items?';
        this.submitText = 'Reject';
        this.title = 'Rejection';
        this.approverAction = 'Reject';
        break;
      case ('Revoke Approval'):
        this.confirmModalText = 'Are you sure you want to revoke approvals? This action will remove the approvals and the ' + this.utilService.setClientNameConvention(this.typeName) + ' has to be re-submitted for approvals.';
        this.submitText = 'Revoke';
        this.title = 'Revoke';
        this.approverAction = 'Revoke';
        break;
    }
    this.approverGroup = group;
    if (this.buttonConfig && this.buttonConfig.hasOwnProperty('enableCommentBox')) {
      let index = this.buttonConfig['enableCommentBox'].findIndex(ele => ele == buttonName);
      if (index >= 0) {
        enableComments = true;
        form = this.buttonConfig['formName'][buttonName];
      }
    }
    this.dataShare.showDialogBox({
      icon: 'icon2-warning',
      title: this.title + ' Confirmation',
      message: this.confirmModalText,
      formName: enableComments ? form : undefined,
      actions: [
        {
          text: 'Cancel',
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: this.submitText,
          submit: enableComments ? true : false,
          class: "btn btn-primary sbh-14 btn-lg",
          closeable: false,
          onClick: (event) => {
            this.approveOrRejectLead(event);
          }
        }
      ]
    });
    event.preventDefault();
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(success: boolean, error: string[]) {
    this.mixpanelService.approvalEvent(this.approverAction, success, error, this.id.toString());
  }
}
