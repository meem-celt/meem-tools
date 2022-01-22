import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-simulation-details',
  templateUrl: './simulation-details.component.html',
  styleUrls: ['./simulation-details.component.scss']
})
export class SimulationDetailsComponent implements OnInit {
  private routeSub: Subscription;
  id: number;
  title: string;
  dimension;
  simulationDetailsData;
  buttonConfig= {"formName" : "createInventorySimulation"};
  loaded = false;
  constructor( private router: Router,
    private route : ActivatedRoute,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private apiService: ApiService) { }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      if (this.id) {
        this.apiService.getSimulationData(this.id).subscribe(res => {
          this.loaded = true;
          if(res && res.results && res.results[0]) {
            this.simulationDetailsData = res.results[0];
            this.title = res.results[0].name;
            this.dimension = res.results[0].dimension;
            this.dataShare.setStickyHeaderTitle({ 'page': 'simulation-details', 'title': this.title });
            this.breadcrumbService.addBreadcrumb({ type: 'Simulation Detail', label: this.title , url: this.router.url })
          }
        });
      }
    });
  }

}
