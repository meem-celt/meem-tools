import { Component, OnInit, Input, SimpleChanges, OnChanges } from '@angular/core';

@Component({
  selector: 'app-revenue-reconcilation-edit-pane',
  templateUrl: './revenue-reconcilation-edit-pane.component.html',
  styleUrls: ['./revenue-reconcilation-edit-pane.component.scss']
})
export class RevenueReconcilationEditPaneComponent implements OnInit, OnChanges {
  goalDetailInfo = {'page': 'goalDetail','editLevel' : 'leadPage'};
  contextualPageName: string;
  @Input() name;
  @Input() goalId;
  @Input() reconEditTab;
  @Input() leadDetailInfo; 

  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.name && changes.name.currentValue) {
      this.goalDetailInfo['goalName'] = changes.name.currentValue;
     }
     if (changes.goalId && changes.goalId.currentValue) {
       this.goalDetailInfo['id'] = changes.goalId.currentValue;
      }
 
     if(changes.leadDetailInfo && changes.leadDetailInfo.currentValue) {
       this.goalDetailInfo['leadId'] = changes.leadDetailInfo.currentValue.leadId;
       this.goalDetailInfo['leadName'] = changes.leadDetailInfo.currentValue.leadName;
     } 
  }

}