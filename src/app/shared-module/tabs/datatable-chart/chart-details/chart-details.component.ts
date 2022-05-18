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
  @Input() expand: Boolean = false;
  @Output() public expandable = new EventEmitter<Boolean>();
  @Output() public extraParamsForChartEvent = new EventEmitter<{}>();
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
  private routeSub: Subscription;
  pageId;
  warning;
  extraParamFormName;
  currentFormConfig;
  initialLoadExtraParam = false;
  extraParamsForChart = {};
  constructor(private apiService: ApiService,
    private utilsService: UtilsService,
    private route: ActivatedRoute,) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      if(this.currentTab?.meta?.['extraParamForm']?.['formName']) {
          this.extraParamFormName = this.currentTab.meta['extraParamForm']['formName'];
      }

      if (this.currentTab.meta && this.currentTab.meta['extraKeyMapping']) {
        this.extraKeyMapping = this.currentTab.meta['extraKeyMapping'];
        this.isExpandable = this.currentTab.meta['isExpandable'];
        this.checkToGetDataUsingUrl(this.extraKeyMapping);
      }
      if (this.currentTab.meta && this.currentTab.meta['legendsParams']) {
        this.passedParams = this.currentTab.meta['legendsParams'];
      }
      if (this.currentTab.meta && this.currentTab.meta['showWarning'] && this.externalData) {
        if (this.currentTab.meta['showWarning']['text'] && this.currentTab.meta['showWarning']['lookUpKey']) {
          const server = this.externalData[this.currentTab.meta['showWarning']['lookUpKey']] ? this.externalData[this.currentTab.meta['showWarning']['lookUpKey']] : '';
          this.warning = this.currentTab.meta['showWarning']['text'][server] ? this.currentTab.meta['showWarning']['text'][server] : '';
        }
      }

      if (this.currentTab.meta && this.currentTab.meta['isShowTerminology']) {
        this.isTerminologyComponent = true;
        this.setTerminologyData(this.currentTab.meta['isShowTerminology']);
      }

      if (this.currentTab?.meta?.['extraParamForm']?.['checkForChangeInParam'] && this.currentTab?.meta?.['extraParamForm']?.['paramKey']) {
        const key = this.currentTab.meta['extraParamForm']['paramKey'];
        const defaultParamValue = this.currentTab.meta['extraParamForm']['defaultParamValue'] ? this.currentTab.meta['extraParamForm']['defaultParamValue'] : '';
        this.extraParamsForChart[key] = defaultParamValue;
        this.extraParamsForChartEvent.emit(this.extraParamsForChart);
      } 
    }
  }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });
    this.getMetricData();
   }

  getMetricData() {
    if (this.externalData) {
      if (this.passedParams && this.passedParams['url']) {
        let params = this.passedParams['params']  ? this.passedParams['params'] : {};
        if(this.extraParamsForChart) {
           params  = {...params,...this.extraParamsForChart};
        }
        this.apiService.getBaseURL(this.passedParams['url'] + this.pageId + '&' + this.apiService.toQueryParams(params)).subscribe(res => {
          this.initialLoad = true;
          if (res && res.results) {
            if (res.results.length === 0) {
              this.resultEmpty = true;
            } else {
              this.metricData = res.results[0];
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
          return '100%';
        } else {
          return ((this.metricData[data.numKey] / this.metricData[data.denKey]) * 100).toFixed(2) + '%';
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

  getDataAfterArthmeticOperation(data) {
    if (data && data.primaryKey && data.secondaryKey && data.operation) {
      if (this.metricData && Number(this.metricData[data.primaryKey]) >= 0 && Number(this.metricData[data.secondaryKey]) >= 0) {
        const calculation = eval(Number(this.metricData[data.primaryKey]) + data.operation + Number(this.metricData[data.secondaryKey]));
        return calculation >= 0 ? calculation.toFixed(0) : 0;
      } else {
        return '-';
      }
    }
  }

  outputFormListener(event) {
    if (event?.controls && this.currentTab?.meta?.['extraParamForm']?.['checkForChangeInParam']) {
      const lookUpKey = this.currentTab.meta['extraParamForm']['checkForChangeInParam']?.['lookUpKey'] ? this.currentTab.meta['extraParamForm']['checkForChangeInParam']?.['lookUpKey'] : '';
      if (lookUpKey && event.controls[lookUpKey]) {
        event.controls[lookUpKey].valueChanges.subscribe(value => {
          if (this.currentTab?.meta?.['extraParamForm']?.['paramKey']) {
            const key = this.currentTab.meta['extraParamForm']['paramKey'];
            const paramType = this.currentTab.meta['extraParamForm']['paramType'];
            const defaultParamValue = this.currentTab.meta['extraParamForm']['defaultParamValue'] ? this.currentTab.meta['extraParamForm']['defaultParamValue'] : '';
            let extraParamsForChart = {};
            if(value && value[0] && key && paramType) {
              extraParamsForChart[key] = value?.[0]?.name === 'All' ? defaultParamValue : value.map(el => el[paramType]).join(",");
            }
            if (JSON.stringify(extraParamsForChart) !== JSON.stringify(this.extraParamsForChart)) {
              this.extraParamsForChart = extraParamsForChart;
              this.extraParamsForChartEvent.emit(this.extraParamsForChart);
              this.getMetricData();
            }  
          }
        });
      }
    }
  }

}
