import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-datatable-chart',
  templateUrl: './datatable-chart.component.html',
  styleUrls: ['./datatable-chart.component.scss']
})
export class DatatableChartComponent implements OnInit {
  @Input() currentTab;
  @Input() externalData;
  @Output() public expandTable = new EventEmitter<Boolean>();
  pageId;
  chartType;
  private routeSub: Subscription;
  constructor(private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      this.getChartType(changes.currentTab.currentValue);
    }
  }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });
  }

  getChartType(currentTab) {
    if (currentTab && currentTab.uiElement) {
      this.chartType = currentTab.uiElement;
    }
  }

  goToSimulationPage() {
    this.router.navigate(['/simulation']);
  }


}
