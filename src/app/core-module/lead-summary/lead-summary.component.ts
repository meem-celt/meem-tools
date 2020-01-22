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
    this.dataShare.toggleEditPencilTopHeaderState(false);
    this.dataShare.gettoggleAddState().subscribe(result => {
      this.addButtonToggle = result;
      // if (result) {
      //   document.getElementById("mySidenav").style.width = "250px";
      // } else {
      //   document.getElementById("mySidenav").style.width = "0";
      // }
    });
  }

  ngOnInit() {
  }

  toggleView(event) {
    this.hide = event;
  }

  closeNav() {
    this.dataShare.toggleAddState(false);
  }

}
