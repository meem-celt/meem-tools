import { Component } from '@angular/core';
import { DataShareService } from '../../_services/dataShare.service';

@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss']
})
export class LeadSummaryComponent {
  addButtonToggle: boolean;
  hide = false;
  constructor(private dataShare: DataShareService) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    this.dataShare.gettoggleAddState().subscribe(result => {
      this.addButtonToggle = result;
    });
  }

  toggleView(event) {
    this.hide = event;
  }
}
