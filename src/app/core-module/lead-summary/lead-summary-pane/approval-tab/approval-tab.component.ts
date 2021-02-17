import { Component, OnInit, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { group } from '@angular/animations';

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
  constructor(private service: ApiService) { }

  ngOnInit(): void {
    this.approvalTable = [];
    this.getApprovalStatus(this.leadId);
  }

  getApprovalStatus(leadId) {
     this.service.getApprovalStatusByLead(leadId).subscribe(res => {
       if(res) {
        this.approvalData = res;
        Object.keys(res.groups).forEach(data => {
          let group = {};
          group['isApproved'] = res.groups['approvalStatusForGroup'] ? true : false;
          group['name'] = data;
          group['approvers'] = res.groups[data].users;
          this.approvalTable.push(group);
          this.approvalTable.push(group);
        });
       }
     });
  }
 
  toggleChevron(event) {

  }
}
