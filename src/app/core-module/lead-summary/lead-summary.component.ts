import { Component, OnInit } from '@angular/core';
import { DataShareService } from '../../_services/dataShare.service';

@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss']
})
export class LeadSummaryComponent implements OnInit {
  addButtonToggle: boolean;
  hide = false;
  constructor(private dataShare: DataShareService) {
    this.dataShare.gettoggleAddState().subscribe(result => {
      this.addButtonToggle = result;
    });
  }

  ngOnInit() {
  }

  toggleView(event) {
    this.hide = event;
  }
}
