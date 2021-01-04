import { Component, Input, SimpleChanges, ViewChild, ElementRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-drilldown-summary',
  templateUrl: './revenue-drilldown-summary.component.html',
  styleUrls: ['./revenue-drilldown-summary.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueDrilldownSummaryComponent {
  @Input() summaryData;
  initialLoad: boolean = false;
  resultData = {
    'total_sales_booked': '',
    'total_booked_revenue': '',
    'total_delivered_revenue': '',
    'total_projection': '',
    'total_pipeline': ''
  };
  today = new Date();
  currencyFormat: string;
  barData = {
    'target': 0,
    'booked': 0,
    'delivered': 0,
    'projection': 0
  }
  screenWidth: number;
  @ViewChild('target') target: ElementRef;
  @ViewChild('booked') booked: ElementRef;
  @ViewChild('projection') projection: ElementRef;
  @ViewChild('bookedProjection') bookedProjection: ElementRef;
  @ViewChild('targetArrow') targetArrow: ElementRef;
  @ViewChild('bookedArrow') bookedArrow: ElementRef;
  @ViewChild('projectionArrow') projectionArrow: ElementRef;
  salesBookedValueLength = 0;

  constructor(private preference: PrefrencesService) {
    this.screenWidth = window.screen.width;
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.summaryData && changes.summaryData.currentValue !== undefined) {
      this.initialLoad = false;
      if (Object.keys(changes.summaryData.currentValue).length > 0) {
        this.barData = {
          'target': 0,
          'booked': 0,
          'delivered': 0,
          'projection': 0
        }
        this.getData(changes.summaryData.currentValue);
      }
    }
  }

  getWidth(summaryData) {
    const data = {
      'target': summaryData['total_sales_booked'],
      'booked': summaryData['total_booked_revenue'],
      'delivered': summaryData['total_delivered_revenue'],
      'projection': summaryData['total_projection']
    }
    let max = 0;
    for (let d in data) {
      if (data[d] > max) {
        max = data[d];
      }
    }
    if (max > 0) {
      this.barData['target'] = Math.round((Number(data.target) / max) * 100);
      this.barData['booked'] = Math.round((Number(data.booked) / max) * 100);
      this.barData['projection'] = Math.round((Number(data.projection) / max) * 100);
      this.barData['delivered'] = Math.round((Number(data.delivered) / max) * 100);
    }
  }

  getData(summaryData) {
    this.getWidth(summaryData);
    let max_currency = Math.max.apply(null, Object.values(summaryData));
    max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
    this.resultData['total_projection'] = Number(NumberFormat.nFormatter(summaryData['total_projection'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    this.resultData['total_pipeline'] = Number(NumberFormat.nFormatter(summaryData['total_pipeline'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    this.resultData['total_booked_revenue'] = Number(NumberFormat.nFormatter(summaryData['total_booked_revenue'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    this.resultData['total_sales_booked'] = Number(NumberFormat.nFormatter(summaryData['total_sales_booked'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    this.resultData['total_delivered_revenue'] = Number(NumberFormat.nFormatter(summaryData['total_delivered_revenue'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    this.salesBookedValueLength = this.resultData['total_sales_booked'].length;
    setTimeout(res => {
      this.initialLoad = true;
    }, 200);
  }

  ngOnInit() {
  }

  setArrowPosition() {
    if (this.target) {
      let targetStyle = window.getComputedStyle(this.target.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.targetArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
    }
    if (this.booked) {
      let targetStyle = window.getComputedStyle(this.booked.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.bookedArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
      if(this.barData.booked === this.barData.target) {
        this.targetArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
      }
    }
    if (this.projection) {
      let targetStyle = window.getComputedStyle(this.projection.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.projectionArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
    }
    if (this.bookedProjection) {
      let targetStyle = window.getComputedStyle(this.bookedProjection.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.projectionArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
    }
  }
  getMargin() {
    return ((32.5 - ((this.salesBookedValueLength - 6) * 6)).toString().concat('px'));
  }
} 