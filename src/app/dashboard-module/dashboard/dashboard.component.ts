import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  host: {
    class:'container-fluid p-0'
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
    this.expand = event.expand;
    this.expandedComponent = event.component;
  }

  ngOnInit() {
  }
  
  ngOnDestroy() {
    const tooltip = document.getElementsByClassName("chartist-tooltip db-tooltip");
    for (let i = 0; i < tooltip.length; i++) {
      tooltip[i].remove();
    }
  }

}
