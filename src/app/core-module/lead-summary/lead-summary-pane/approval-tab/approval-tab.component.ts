import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-approval-tab',
  templateUrl: './approval-tab.component.html',
  styleUrls: ['./approval-tab.component.scss']
})
export class ApprovalTabComponent implements OnInit {
  @Input() leadId;
  approvalTable: Array<{}>;
  isApprovalStateOpen = {};
  constructor() { }

  ngOnInit(): void {
    this.approvalTable = [{
      'name': 'Salesx',
      'type': 'pending Approval',
      'approvers' : [
        {'name':'Arun Kumar Sharma'},
        {'name':'Vishnu Kumar Singh'}
      ],
      'isApproved': true
    },
    {
      'name': 'Finance Department',
      'type': 'pending Approval',
      'approvers' : [
        {'name':'Arun Kumar Sharma'},
        {'name':'Vishnu Kumar Singh'}
      ],
      'isApproved': false
    }]
  }
 
  toggleChevron(event) {

  }
}
