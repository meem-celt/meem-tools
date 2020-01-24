import { Component } from '@angular/core';
import { DataShareService } from '../../_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss']
})
export class LeadSummaryComponent {
  addButtonToggle: boolean;
  hide = false;
  constructor(private dataShare: DataShareService,
    private router: Router) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    if (this.router.url === '/core/leadSummary') {
      this.dataShare.gettoggleAddState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          this.addButtonToggle = result['isOpened'];
        }
      });
    }
  }

  toggleView(event) {
    this.hide = event;
  }
}
