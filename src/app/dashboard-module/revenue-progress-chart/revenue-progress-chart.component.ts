import { Component, ViewChild, ElementRef, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth, startOfYear } from 'date-fns';
import { MixpanelService } from '../../_services/mixpanel.service';

@Component({
  selector: 'app-revenue-progress-chart',
  templateUrl: './revenue-progress-chart.component.html',
  styleUrls: ['./revenue-progress-chart.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RevenueProgressChartComponent {
  resultData = {
    'delivered_revenue__sum': '',
    'booked_revenue__sum': '',
    'target__sum': ''
  };
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  initialLoad: boolean = false;
  currencyFormat: string;
  screenWidth: number;
  barData = {
    'target': 0,
    'booked': 0,
    'delivered': 0
  }
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'metrics': ['target','booked_revenue','delivered_revenue', 'pipeline'],
    }
  }

  @ViewChild('target') target: ElementRef;
  @ViewChild('booked') booked: ElementRef;
  @ViewChild('targetArrow') targetArrow: ElementRef;
  @ViewChild('bookedArrow') bookedArrow: ElementRef;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private preference: PrefrencesService,
    private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef) {
    this.changeDateRange(false);
    this.screenWidth = window.screen.width;
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  changeDateRange(isYearly) {
    this.resultArrived = false;
    if (isYearly) {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
    } else {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    }
    this.getData();
  }

  getWidth() {
    const data = {
      'target': this.resultData['target__sum'],
      'booked': this.resultData['booked_revenue__sum'],
      'delivered': this.resultData['delivered_revenue__sum']
    }
    let max = 0;
    for (let d in data) {
      if (data[d] > max) {
        max = data[d];
      }
    }
    if (max > 0) {
      this.barData.target = Math.round((Number(data.target) / max) * 100);
      this.barData.delivered = Math.round((Number(data.delivered) / max) * 100);
      this.barData.booked = Math.round((Number(data.booked) / max) * 100);
    }
  }

  getData() {
    this.startTime = new Date().getTime();
    this.service.getDashboardMetrics(this.params).subscribe((result) => {
      this.initialLoad = true;
      if (result.length === 0) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
        if (typeof result === "object" && !Array.isArray(result) && result !== null) {
          result = [result];
        }
        this.resultData = result[0];
        this.getWidth();
        let max_currency = Math.max.apply(null, [this.resultData['delivered_revenue__sum'], this.resultData['booked_revenue__sum'], this.resultData['target__sum']]);
        max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
        this.resultData['delivered_revenue__sum'] = this.resultData['delivered_revenue__sum'] ? Number(NumberFormat.nFormatter(this.resultData['delivered_revenue__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol : "0";
        this.resultData['booked_revenue__sum'] = this.resultData['booked_revenue__sum'] ? Number(NumberFormat.nFormatter(this.resultData['booked_revenue__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol : "0";
        this.resultData['target__sum'] = this.resultData['target__sum'] ? Number(NumberFormat.nFormatter(this.resultData['target__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol : "0";
        this.resultArrived = true;
      }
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
    if (this.booked) {
      let targetStyle = window.getComputedStyle(this.booked.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.bookedArrow.nativeElement.setAttribute('style', 'right:' + (right - 1) + 'px');
    }
  }

  //Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated("Revenue: All", false, this.startTime, this.endTime);
  }
}
