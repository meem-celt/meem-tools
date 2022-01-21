import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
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
  @Input() expand:Boolean = false;
  @Output() public expandable = new EventEmitter<Boolean>();
  isExpandable:Boolean = false;
  extraKeyMapping;
  passedParams = {};
  metricData = {};
  initialLoad = false;
  resultEmpty = false;
  private routeSub: Subscription;
  constructor(private apiService: ApiService,
    private route: ActivatedRoute,
    private utilsService: UtilsService ) { }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      if(this.currentTab.meta && this.currentTab.meta['extraKeyMapping']) {
        this.extraKeyMapping = this.currentTab.meta['extraKeyMapping'];
        this.isExpandable = this.currentTab.meta['isExpandable'];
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
          this.initialLoad = true;
          if (res && Array.isArray(res)) {
            if (res.length === 0) {
              this.resultEmpty = true;
            } else {
              this.metricData = res[0];
            }
          }
        }, err => {
          this.initialLoad = true;
        });
      }
    }
  }

  getColor(metricData, data) {
    if(data && data.numKey && data.denKey && metricData) {
      return Number((metricData[data.numKey] / metricData[data.denKey]).toFixed(2)) > 50 ? '#0A6E41' : '#FF5252';
    }
  }

  toggleTableView() {
     this.expand = !this.expand;
     this.expandable.emit(this.expand);
  }

}
