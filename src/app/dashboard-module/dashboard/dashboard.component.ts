import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  host: {
    class:'row col mx-0 flex-column align-content-center'
  }
})
export class DashboardComponent implements OnInit {
  sticky:boolean = false;
  expand: boolean = false;
  expandedComponent = '';
  title = 'Dashboard';

  constructor(private dataShare: DataShareService) {
    this.dataShare.setStickyHeaderTitle(this.title);
  }

  handleExpandDashboardGraph(event) {
    console.log(event, 'aaa');
    this.expand = event.expand;
    this.expandedComponent = event.component;
  }

  ngOnInit() {
  }

}
