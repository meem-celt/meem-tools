import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lead-li-pane',
  templateUrl: './lead-li-pane.component.html',
  styleUrls: ['./lead-li-pane.component.scss']
})

export class LeadLIPaneComponent implements OnInit {
  addButtonToggle: any;
  constructor(
      private dataShare: DataShareService,
      private router: Router
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
            console.log(result);
            this.addButtonToggle = result['isOpened'];
        }
    });
   }

  ngOnInit() {
  }
  closeNav() {
    this.dataShare.toggleAddState({'isOpened': false, 'activeURL': this.router.url});
  }

}
