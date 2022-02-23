import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-revenue-reconciliation',
  templateUrl: './revenue-reconciliation.component.html',
  styleUrls: ['./revenue-reconciliation.component.scss']
})
export class RevenueReconciliationComponent implements OnInit {
  title = "Revenue Recon";
  componentName = "RevenueReconComponent";
  page = "revenueRecon"
  componentSub: Subscription;
  metaData:any;
  constructor(private dataShare: DataShareService,
    private service: ApiService) { }

  ngOnInit(): void {
    if (this.componentName) {
      this.componentSub = this.service.getComponentConfig(this.componentName).subscribe(configs => {
        if (configs.length > 0) {
          this.metaData = configs[0].config;
        }
      })
    }
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueRecon', 'title': this.title });
  } 
  toggleView(event){
    
  }
}
