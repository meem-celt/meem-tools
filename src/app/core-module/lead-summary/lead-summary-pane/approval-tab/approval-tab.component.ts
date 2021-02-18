import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';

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

  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  constructor(private service: ApiService,  private modalService: BsModalService) { }

  ngOnInit(): void {
    this.approvalTable = [];
    this.getApprovalStatus(this.leadId);
  }

  getApprovalStatus(leadId) {
     this.service.getApprovalStatusByLead(leadId).subscribe(res => {
       if(res) {
        this.approvalData = res;
        this.initialLoad = true;
        Object.keys(res.groups).forEach((data,index) => {
          let group = {};
          group['isApproved'] = res.groups[data]['approvalStatusForGroup'] ? true : false;
          group['name'] = data;
          group['approvers'] = res.groups[data].users;
          group['approvers'].forEach(res => {
            res = ReconReportsTimeConversion.getTimeDifference(res, res['timestampOfAction']);
          });
          this.isApprovalStateOpen[index] = true;
          this.approvalTable.push(group);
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
      this.service.setApprovalStatus(this.leadId,data).subscribe(res => {
        if(res) {
          this.approvalTable = [];
          this.initialLoad = false;
          this.modalService.hide(22);
          this.getApprovalStatus(this.leadId);
        }
      })  
    }
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  openConfirmModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }
}
