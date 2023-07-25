import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'dashboard-scorecard-chart',
  templateUrl: './scorecard-chart.component.html'
})
export class ScorecardChartComponent implements OnChanges {
  @Input() config: any;
  @Input() data: any;
  @Input() bottomData: any;
  @Input() mini: boolean;
  @Input() clickability: boolean;
  currency: string;
  currencyFormat: string;
  decimalsFormat: number;
  mainValue = 0;
  subValue: number;
  showSubValue: boolean;
  isPercentage: boolean;
  subText: any;
  metricKeys: string[];
  hideFooter = false;
  noShortForm = false;
  color = '#d8d8d8';

  constructor(private preference: PrefrencesService, private service: ApiService, private utilService: UtilsService,
    private router: Router) {
    this.preference.getPreferences().subscribe(result => {
      this.currency = result.filter(el => el['name'] == 'currency')[0]['value'];
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data?.currentValue) {
      if (changes.data.firstChange) {
        this.setInitialValues();
      }
      this.getData();
    }
    if (changes.bottomData?.currentValue) {
      this.getBottomData();
    }
  }

  setInitialValues() {
    this.isPercentage = this.config?.isPercentage;
    this.subText = this.config?.bottomInfo?.text;
    this.hideFooter = this.config?.hideFooter;
    this.color = this.config?.color ?? '#d8d8d8';
    this.noShortForm = this.config?.noShortForm;
  }

  getData() {
    this.showSubValue = false;
    let metricKey: string;
    if (this.config?.metrics && Object.keys(this.config.metrics).length) {
      metricKey = Object.keys(this.config.metrics)[0];
    } else {
      metricKey = Object.keys(this.data[0])[0];
    }

    if (Array.isArray(this.data)) {
      this.mainValue = this.data[0][metricKey] ?? 0;
    } else {
      this.mainValue = this.data[metricKey] ?? 0;
    }
  }

  getBottomData() {
    this.showSubValue = true;
    let metricKey: string;
    if (this.config.bottomInfo?.metrics && Object.keys(this.config.bottomInfo.metrics).length) {
      metricKey = Object.keys(this.config.bottomInfo.metrics)[0];
    } else {
      metricKey = 'Percentage Change';
    }

    if (Array.isArray(this.bottomData)) {
      this.subValue = this.bottomData[0][metricKey] ?? 0;
    } else {
      this.subValue = this.bottomData[metricKey] ?? 0;
    }
  }

  setClickability() {
    let clickability = this.config?.clickability;
    let clickabilityType = this.config?.clickabilityType ?? 'tab';

    if (this.clickability && clickability) {
      if (clickabilityType == 'url') {
        this.router.navigateByUrl(clickability);
      } else if (clickabilityType == 'link') {
        window.open(clickability, '_blank');
      } else {
        this.service.getWidgetTabConfigurations(clickability).subscribe(config => {
          if (config?.results?.length) {
            this.utilService.addEntityTab(config.results[0]);
          }
        });
      }
    }
  }
}
