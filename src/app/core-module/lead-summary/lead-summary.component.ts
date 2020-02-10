import { Component } from '@angular/core';
import { DataShareService } from '../../_services/dataShare.service';
import { Router } from '@angular/router';
import { DatatableConfig } from '../../app.config';
@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss']
})
export class LeadSummaryComponent {
  addButtonToggle: boolean;
  hide = false;
  dataTablePage: string;
  constructor(private dataShare: DataShareService,
    private router: Router) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    if (this.router.url === '/core/leadSummary') {
      this.dataShare.getToggleAddState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          this.addButtonToggle = result['isOpened'];
        }
      });
    }
    this.dataTablePage = DatatableConfig.LEADSUMMARY;
  }

  toggleView(event) {
    this.hide = event;
  }
}
