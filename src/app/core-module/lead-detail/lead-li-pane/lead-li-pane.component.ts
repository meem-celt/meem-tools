import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
// import { LineItemDetails } from 'src/app/_models/lineItemDetail';

@Component({
  selector: 'app-lead-li-pane',
  templateUrl: './lead-li-pane.component.html',
  styleUrls: ['./lead-li-pane.component.scss']
})

export class LeadLIPaneComponent implements OnInit {
  addButtonToggle: any;
  loadTargeting: boolean;

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
  }

  ngOnInit() {
    this.loadTargeting = false;

  }

  loadTargetingComponent(){
    this.loadTargeting = true;
  }

  closeNav() {
    this.dataShare.toggleAddState({ 'isOpened': false, 'activeURL': this.router.url });
  }

}
