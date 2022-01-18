import { Component, OnInit, Output } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-create-simulation',
  templateUrl: './create-simulation.component.html',
  styleUrls: ['./create-simulation.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreateSimulationComponent implements OnInit {
  title = 'Create Simulation';
  buttonConfig;
  activeFormTab;
  page = DatatableConfig.SIMULATION_DATATABLE;
  datatableFilterParams = {};
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private router: Router) {
    this.buttonConfig = this.router.getCurrentNavigation().extras.state.formGroupConfig;
  }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'create-simulation', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
  }

  getActiveFormTab($event) {
    this.activeFormTab = $event;
  }

}
