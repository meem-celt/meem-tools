import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-chart-details',
  templateUrl: './chart-details.component.html',
  styleUrls: ['./chart-details.component.scss']
})
export class ChartDetailsComponent implements OnInit, OnChanges {
  @Input() currentTab;
  @Input() dataTableId;
  @Input() chartTab;
  @Input() externalData;
  extraKeyMapping;
  passedParams = {};
  private routeSub: Subscription;
  constructor(private apiService: ApiService,
    private route: ActivatedRoute,
    private utilsService: UtilsService ) { }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      if(this.currentTab.meta && this.currentTab.meta['extraKeyMapping']) {
        this.extraKeyMapping = this.currentTab.meta['extraKeyMapping'];
      }
      if (this.currentTab.meta && this.currentTab.meta['legendsParams']) {
        this.passedParams = this.currentTab.meta['legendsParams'];
        this.getMetricData();
      }
    }
  }

  ngOnInit(): void { }

  getMetricData() {
    if (this.externalData) {
      if (this.passedParams && this.passedParams['report_parameters']) {
         let report_parameters = this.utilsService.setMetricParamsForSimulation(this.passedParams, this.externalData);
         this.apiService.getSimulationMetricData(report_parameters).subscribe(res => {
            if(res && res.results) {
            }
         });
      }
    }
  }

}
