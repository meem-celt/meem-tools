import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-datatable-chart',
  templateUrl: './datatable-chart.component.html',
  styleUrls: ['./datatable-chart.component.scss']
})
export class DatatableChartComponent implements OnInit {
  @Input() currentTab;
  @Input() externalData;
  @Output() public expandTable = new EventEmitter<Boolean>();
  @Output() public extraParamsForChartEvent = new EventEmitter<{}>();
  pageId;
  chartType;
  private routeSub: Subscription;
  constructor(private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private dataShare: DataShareService) { }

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
    
  }

  setLoader(isLoading = false) {
    this.dataShare.setLoaderState({ loading: isLoading });
  }

  cancelSimulationForecast() {
    this.dataShare.showDialogBox({
      icon: 'icon2-warning',
      title: 'Discard',
      message: 'Are you sure you want to cancel simulation?',
      actions: [
        {
          text: 'Cancel',
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: 'Yes',
          class: "btn btn-primary sbh-14 btn-lg",
          closeable: true,
          onClick: () => {
            this.cancelSimulation();
          }
        }
      ]
    });
  }

  cancelSimulation() {
    this.setLoader(true);
    this.apiService.cancelSimulationForecast(this.pageId).subscribe(res => {
      if (res) {
        this.setLoader();
        this.router.navigate(['/simulation']);
      }
    }, err => {
      this.setLoader();
    });
  }

}
