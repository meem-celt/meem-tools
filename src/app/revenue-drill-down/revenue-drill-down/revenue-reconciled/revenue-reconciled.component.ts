import { Component, Input, SimpleChanges, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-reconciled',
  templateUrl: './revenue-reconciled.component.html',
  styleUrls: ['./revenue-reconciled.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueReconciledComponent implements OnChanges {
  @Input() header;
  @Input() footer;
  @Input() pipelineData;

  deliveredRevenue = '';
  nonFormattedDeliveredRevenue = '';
  initialLoad = false;
  lastUpdatedValue;
  currencyFormat: string;

  constructor(private apiService: ApiService, private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pipelineData && changes.pipelineData.currentValue && changes.pipelineData.currentValue !== undefined) {
      let max_currency = Math.max.apply(null, [changes.pipelineData.currentValue]);
      max_currency = NumberFormat.nFormatter(changes.pipelineData.currentValue, 0, this.currencyFormat);
      this.nonFormattedDeliveredRevenue = changes.pipelineData.currentValue;
      this.deliveredRevenue = Number(NumberFormat.nFormatter(changes.pipelineData.currentValue, 2, 'en-US', max_currency.si)) + ' ' + max_currency.symbol;
      this.getSalesPersonMetric();
    } else {
      this.initialLoad = false;
    }
  }

  getSalesPersonMetric() {
    this.apiService.getSalesPersonMetricData().subscribe(res => {
      if(res) {
        this.lastUpdatedValue = res.results[0].modified_date;
        this.initialLoad = true;
      }
    });
  }

}