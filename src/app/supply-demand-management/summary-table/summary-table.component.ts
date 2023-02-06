import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { lastValueFrom, Subscription } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MetricService } from 'src/app/_services/metric.service';

@Component({
  selector: 'app-summary-table',
  templateUrl: './summary-table.component.html',
  styleUrls: ['./summary-table.component.scss']
})
export class SummaryTableComponent {
  @Input() name;
  config: any;
  evalResponse: string;
  data = {};
  globalFilterSubscription: Subscription;
  globalFilter: any;
  globalFilterChanged = 0;
  metaDataConfig: any = {
    'templateColumns': 3,
    'mode': 'dark',
    'isDetailPage': false,
    'templateRows': 2,
    'mixPanelExpanded': false
  };
  loaded = false;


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
    let parms = {};
    parms['name'] = this.name + "-summaryTable";
    parms['type'] = "summaryTable";
    lastValueFrom(this.api.getConfiguration(this.api.toQueryParams(parms))).then(result => {
      if (result && Array.isArray(result) && result.length > 0) {
        this.config = { "params": result[0]['config']['report_parameter'] };
        this.evalResponse = result[0]['config']['handle_response']['value'];
        this.getData();
      }
    });
  }

  getData() {
    const key = "property"
    if (this.config) {
      const params = this.metricService.setParams(this.config, this.globalFilter);
      lastValueFrom(this.api.postBaseURL('core/report/', params)).then(result => {
        if (result && Array.isArray(result)) {
          let data = {};
          result = [
            {
              "booked": 1,
              "property": "hpw1",
              "pitched": 2
            },
            {
              "booked": 3,
              "property": "hpw2",
              "pitched": 4
            }
          ];
          eval(this.evalResponse); // in config write the JS code to save value to local variable data.
          this.data = data ? data : {};
          this.loaded = true;
          this.cdr.detectChanges();
        }
      });
    }
  }
}
