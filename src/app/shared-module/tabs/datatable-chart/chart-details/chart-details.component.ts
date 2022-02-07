import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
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
  @Input() expand: Boolean = false;
  @Output() public expandable = new EventEmitter<Boolean>();
  isExpandable: Boolean = false;
  extraKeyMapping;
  passedParams = {};
  metricData = {};
  initialLoad = false;
  resultEmpty = false;
  isTerminologyStateOpen = {};
  terminologyHeading;
  terminologyArr = [];
  isShowTerminologyComponent = false;
  isTerminologyComponent = false;
  extraDataFromUrls = {};
  constructor(private apiService: ApiService,
    private utilsService: UtilsService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      if (this.currentTab.meta && this.currentTab.meta['extraKeyMapping']) {
        this.extraKeyMapping = this.currentTab.meta['extraKeyMapping'];
        this.isExpandable = this.currentTab.meta['isExpandable'];
        this.checkToGetDataUsingUrl(this.extraKeyMapping);
      }
      if (this.currentTab.meta && this.currentTab.meta['legendsParams']) {
        this.passedParams = this.currentTab.meta['legendsParams'];
        this.getMetricData();
      }

      if (this.currentTab.meta && this.currentTab.meta['isShowTerminology']) {
        this.isTerminologyComponent = true;
        this.setTerminologyData(this.currentTab.meta['isShowTerminology']);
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
    if (data && data.numKey && data.denKey && metricData) {
      return Number(((metricData[data.numKey] / metricData[data.denKey]) * 100).toFixed(2)) > 50 ? '#0A6E41' : '#FF5252';
    }
  }

  toggleTableView() {
    this.expand = !this.expand;
    this.expandable.emit(this.expand);
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isTerminologyStateOpen[i] = isOpen;
  }

  setTerminologyData(terminologyMeta) {
    if (terminologyMeta && terminologyMeta['title']) {
      this.terminologyHeading = terminologyMeta['title'] ? terminologyMeta['title'] : '-';
      this.terminologyArr = terminologyMeta['terminologyArr'] ? terminologyMeta['terminologyArr'] : [];
    }
  }

  getPercentageData(data) {
    if (data && data.numKey && data.denKey) {
      if (this.metricData && this.metricData[data.numKey] >= 0 && this.metricData[data.denKey] > 0) {
        if(this.metricData[data.numKey] >= this.metricData[data.denKey]) {
          return 100;
        } else {
          return ((this.metricData[data.numKey] / this.metricData[data.denKey]) * 100).toFixed(2);
        }
      } else {
        return '-';
      }
    }
  }

  checkToGetDataUsingUrl(extraKeyMapping) {
    extraKeyMapping.forEach(map => {
      if(map.type === 'url' && map.hasOwnProperty('url')) {
        this.extraDataFromUrls[map.key] = '-';
        if(map.lookUpKey && this.externalData && this.externalData[map.lookUpKey] && this.externalData[map.lookUpKey]['id']) {
           const urlID = this.externalData[map.lookUpKey]['id'];
           this.apiService.getBaseURL(map.url + urlID).subscribe(res => {
            if(res && res.results && res.results[0]) {
              this.extraDataFromUrls[map.key] = res.results[0][map.key];
            }
         });
        }
      }
    });
  }

}
