import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { lastValueFrom, Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-simulation-details',
  templateUrl: './simulation-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SimulationDetailsComponent implements OnInit {
  private routeSub: Subscription;
  id: number;
  title: string;
  dimension;
  simulationDetailsData;
  loaded = false;
  constructor(private router: Router,
    private route: ActivatedRoute,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      if (this.id) {
        this.apiService.getSimulationData(this.id).subscribe(res => {
          if (res && res.results && res.results[0]) {
            this.simulationDetailsData = res.results[0];
            this.title = res.results[0].name;
            if(res.results[0].dimension && res.results[0].dimension.hasOwnProperty('name') && res.results[0].dimension['name'] === 'Custom') {
              const dimensions = async () => await this.getForecastDimensions();
              dimensions().then(value => {
                if (value) {
                  res.results[0].dimension = value.filter(el => (el.name).toLowerCase() === ('LineItem').toLowerCase())[0] ? value.filter(el => (el.name).toLowerCase() === ('LineItem').toLowerCase())[0] : null;
                  this.setDimension(res.results[0].dimension);
                }
              });
            } else {
               this.setDimension(res.results[0].dimension);
            }
            this.dataShare.setStickyHeaderTitle({ 'page': 'simulation-details', 'title': this.title });
            this.breadcrumbService.addBreadcrumb({ type: 'Simulation Detail', label: this.title, url: this.router.url });
          }
          this.cdr.detectChanges();
        });
      }
    });
  }

  setDimension(dimension) {
    this.dimension = dimension;
    this.loaded = true;
  }
 
  async getForecastDimensions() {
    let forecastingDimensions = [];
    let params = { 'fields': 'id,name' };
    await lastValueFrom(this.apiService.getForecastingDimension(this.apiService.toQueryParams(params))).then(res => {
      if (res && res.results) {
        forecastingDimensions = res.results;
        return forecastingDimensions;
      }
    });
    return forecastingDimensions;
  }
}
