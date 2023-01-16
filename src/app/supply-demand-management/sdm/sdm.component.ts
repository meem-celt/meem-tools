import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-sdm',
  templateUrl: './sdm.component.html',
  styleUrls: ['./sdm.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class SdmComponent {
  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService) {
    this.dataShare.setStickyHeaderTitle({ 'page': 'sdm', 'title': "Supply Demand Management" });
    this.breadcrumbService.addBreadcrumb({type: 'sdm', label: "sdm", url: this.router.url });
  }

}
