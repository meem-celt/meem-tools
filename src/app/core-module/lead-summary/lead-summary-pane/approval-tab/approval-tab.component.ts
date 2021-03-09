import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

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
  approverId;
  initialLoad = false;
  is_no_approval_required = false;

  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  constructor(private service: ApiService,  private modalService: BsModalService, private snackbarService: SnackbarService,
    private dataShare : DataShareService) { }

  isLeadApproving = false;  

  ngOnInit(): void {
    this.approvalTable = [];
    this.getApprovalStatus(this.leadId);
  }

  getApprovalStatus(leadId) {
     this.service.getApprovalStatusByLead(leadId).subscribe(res => {
       if(res) {
        this.approvalData = res;
        this.initialLoad = true;
        if(res.no_approval_required) {
          this.is_no_approval_required = true;
        }
        Object.keys(res.groups).forEach((data,index) => {
          let group = {};
          group['isApproved'] = res.groups[data]['approvalStatusForGroup'] ? true : false;
          group['name'] = data;
          group['approvers'] = res.groups[data].users;
          group['approvers'].forEach(res => {
            if(res['timestampOfAction']) {
              res = ReconReportsTimeConversion.getTimeDifference(res, res['timestampOfAction']);
            }
          });
          this.isApprovalStateOpen[index] = true;
          for(let i =0 ;i<=20 ; i++) {
            this.approvalTable.push(group);
          }
         
        });
       }
     });
     this.service.getLead(this.leadId, { fields: 'approvals_dict' }).subscribe(res => {
      if (res && res['approvals_dict']) {
        this.approverId = res.approvals_dict.approver_id; 
      }
    });
  }
 
  toggleChevron(i,$event) {
    this.isApprovalStateOpen[i] = $event;
  }

  approveLead() {
    if(this.approverId) {
      let data = {
        "approver_id":  this.approverId,
        "approve": true
      }
      this.isLeadApproving = true;
      this.service.setApprovalStatus(this.leadId,data).subscribe(res => {
        if(res) {
          this.approvalTable = [];
          this.initialLoad = false;
          this.isLeadApproving = false;
          this.modalService.hide(22);
          this.getApprovalStatus(this.leadId);
          this.dataShare.toggleReloadDatatable(true);
          this.setToast('Lead has been approved succesfully');
        }
      }, err => {
        this.isLeadApproving = false;
        this.modalService.hide(22);
        this.setToast('Lead has not been approved');
      });
    } else {
      this.setToast('Lead does not have approver id');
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
