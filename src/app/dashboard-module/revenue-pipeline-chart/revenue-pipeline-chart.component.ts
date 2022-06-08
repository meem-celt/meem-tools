import { Component, ViewChild, ElementRef, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth } from 'date-fns';
import { MixpanelService } from '../../_services/mixpanel.service';

@Component({
  selector: 'app-revenue-pipeline-chart',
  templateUrl: './revenue-pipeline-chart.component.html',
  styleUrls: ['./revenue-pipeline-chart.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RevenuePipelineChartComponent {
  initialLoad: boolean = false;
  resultEmpty: boolean = false;
  screenWidth: number;
  resultData = {
    'projection__sum': '',
    'pipeline__sum': '',
    'target__sum': '',
    'booked_revenue__sum': ''
  };
  today = new Date();
  currencyFormat: string;
  barData = {
    'target': 0,
    'booked': 0,
    'pipeline': 0,
    'projection': 0
  }

  params = {
    "report_parameters": {
      "date_range": {
        "start_date": '',
        "end_date": ''
      },
      "dimensions": [
      ],
      "metrics": [
        "booked_revenue",
        "pipeline",
        "target"
      ]
    }
  }

  @ViewChild('target') target: ElementRef;
  @ViewChild('projection') projection: ElementRef;
  @ViewChild('targetArrow') targetArrow: ElementRef;
  @ViewChild('projectionArrow') projectionArrow: ElementRef;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private preference: PrefrencesService,
    private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef) {
    // Set start and end dates
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
    
    this.screenWidth = window.screen.width;
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });

    this.getData();
  }

  getWidth() {
    const data = {
      'target': this.resultData['target__sum'],
      'booked': this.resultData['booked_revenue__sum'],
      'pipeline': this.resultData['pipeline__sum'],
      'projection': this.resultData['projection__sum']
    }
    let max = 0;
    for (let d in data) {
      if (data[d] >= max) {
        max = data[d];
      }
    }
    if (max > 0) {
      this.barData.target = Math.round((Number(data.target) / max) * 100);
      this.barData.pipeline = Math.round((Number(data.pipeline) / max) * 100);
      this.barData.booked = Math.round((Number(data.booked) / max) * 100);
      this.barData.projection = Math.round((Number(data.projection) / max) * 100);
    }
  }


  getData() {
    this.startTime = new Date().getTime();
    this.service.getDashboardMetrics(this.params).subscribe((result) => {
      if (Array.isArray(result) && result.length === 0) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
        if (typeof result === "object" && !Array.isArray(result) && result !== null) {
          result = [result];
        }
        this.resultData = result[0];
        let max_currency = Math.max.apply(null, [this.resultData['pipeline__sum'], this.resultData['booked_revenue__sum'], this.resultData['target__sum']]);
        max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
        this.resultData['projection__sum'] = this.resultData['booked_revenue__sum'] + (0.5 * Number(this.resultData['pipeline__sum']));

        // Calculate widths before formatting.
        this.getWidth();

        this.resultData['projection__sum'] = Number(NumberFormat.nFormatter(this.resultData['projection__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['pipeline__sum'] = Number(NumberFormat.nFormatter(this.resultData['pipeline__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['booked_revenue__sum'] = Number(NumberFormat.nFormatter(this.resultData['booked_revenue__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['target__sum'] = Number(NumberFormat.nFormatter(this.resultData['target__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
      }
      this.initialLoad = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
      this.cdr.detectChanges();
      this.setArrowPosition();
    });
  }

  setArrowPosition() {
    if (this.target) {
      let targetStyle = window.getComputedStyle(this.target.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.targetArrow.nativeElement.setAttribute('style', 'right:' + (right - 1) + 'px');
    }
    if (this.projection) {
      let targetStyle = window.getComputedStyle(this.projection.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.projectionArrow.nativeElement.setAttribute('style', 'right:' + (right - 1) + 'px');
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Revenue: Pipeline', false, this.startTime, this.endTime);
  }
}