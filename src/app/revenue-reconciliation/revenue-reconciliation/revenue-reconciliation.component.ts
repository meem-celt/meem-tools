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
  page = "revenueRecon";
  limit: any;
  tabConfig:any;
  componentSub: Subscription;
  dataSubscription: Subscription;
  metaData: any;
  data:any;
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
    this.getTabData(this.page);
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueRecon', 'title': this.title });
  }

  toggleView(event) {

  }

  filterSearchTextData(event: any) {

  }

  getTabData(page_name) {
    this.service.getTabConfiguration(page_name).subscribe((result:any) => {
      if(Array.isArray(result) && result.length>0 && result[0].meta && result[0].meta.hasOwnProperty('limit')){
        this.limit = result[0].meta['limit'];
      }
      this.tabConfig = result;
    });
  }

  getFilterData(event: any) {

  }
}
