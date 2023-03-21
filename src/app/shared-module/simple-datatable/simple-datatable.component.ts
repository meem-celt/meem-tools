import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { Subscription, lastValueFrom } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MetricService } from 'src/app/_services/metric.service';

@Component({
  selector: 'app-simple-datatable',
  templateUrl: './simple-datatable.component.html',
  styleUrls: ['./simple-datatable.component.scss']
})
export class SimpleDatatableComponent {
  @Input() name;
  config: any;
  evalResponse: string;
  data;
  globalFilterSubscription: Subscription;
  globalFilter: any;
  globalFilterChanged = 0
  loaded = false;
  summaryAPI: any;
  columns = [];
  viewBy: string;
  overAllConfig: any;

  constructor(private dataShare: DataShareService,
    private api: ApiService,
    private metricService: MetricService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.getSummaryTableConfig();
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      this.globalFilter = filters;
      this.getData();
      this.globalFilterChanged++;
      this.cdr.detectChanges();
    });
  }

  getSummaryTableConfig() {
    let params = {};
    params['name'] = this.name + "-summaryTable";
    params['type'] = "summaryTable";
    lastValueFrom(this.api.getConfiguration(this.api.toQueryParams(params))).then(async result => {
      if (result && Array.isArray(result) && result.length > 0) {
        this.overAllConfig = result[0]?.config ?? {};
        const dataTableConfig = result?.[0]?.['config']?.['columnType'] ? await this.getDataTableConfig(result[0]['config']['columnType']) : {};
        this.columns = dataTableConfig?.['columns'] ? dataTableConfig?.['columns'].sort((a, b) => a.orderingNumber - b.orderingNumber) : [];
        this.config = result[0]['config']['reports'];
        this.evalResponse = result[0]['config']['handle_response']['value'];
        this.getData();
      }
    });
  } 

  async getDataTableConfig(dataTable) {
    let dataTableConfig = [];
    await lastValueFrom(this.api.getDataTableConfigurations(dataTable)).then(result => dataTableConfig = result?.results?.[0] ?? {});
    return dataTableConfig;
  }

  getSummaryData(params) {
    if (this.summaryAPI) {
      this.summaryAPI.unsubscribe();
    }
    if (this.overAllConfig?.getSummaryDataAPI && this.overAllConfig?.getSummaryDataAPIType) {
      this.loaded = false;
      if (this.overAllConfig.getSummaryDataAPIType === 'post')
        this.summaryAPI = this.api.postBaseURL(this.overAllConfig.getSummaryDataAPI, params).subscribe({
          next: result => {
            if (result && Array.isArray(result)) {
              let data = {};
              this.evalResponse ? eval(this.evalResponse) : ''; // in config write the JS code to save value to local variable data.
              this.data = data ? data : {};
              this.loaded = true;
              this.cdr.detectChanges();
            }
          }, error: error => {
            this.loaded = true;
          }
        })
    }
  }

  getData() {
    if (this.config) {
      this.viewBy = this.globalFilter?.view_by?.label ?? this.viewBy;
      const reporting_parameters = JSON.parse(JSON.stringify(this.metricService.getViewByReportingParameters(this.config, this.viewBy)));
      const params = this.metricService.setParams(JSON.parse(JSON.stringify({ "params": reporting_parameters })), this.globalFilter);
      this.columns.map(config => { config?.type && config?.['setColumnTypeByView']?.[this.viewBy] ? config.type = config['setColumnTypeByView'][this.viewBy] : config });
      this.getSummaryData(params);
    }
  }

  ngOnDestroy(): void {
    if (this.summaryAPI) {
      this.summaryAPI.unsubscribe();
    }
  }
}
