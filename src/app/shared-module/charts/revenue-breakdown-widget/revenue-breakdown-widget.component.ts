import { Component, Input, SimpleChanges, ViewChild, ElementRef } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { LineItemDocumentsComponent } from '../../wizard/line-item-documents/line-item-documents.component';

@Component({
  selector: 'app-revenue-breakdown-widget',
  templateUrl: './revenue-breakdown-widget.component.html',
  styleUrls: ['./revenue-breakdown-widget.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueBreakdownWidgetComponent {

  /* Common Inputs to be configured for use */
  @Input() summaryData;
  @Input() height;
  @Input() header;
  @Input() showDate;
  @Input() mappings;

  objectkeys = Object.keys;
  initialLoad: boolean = false;
  resultData = {};
  mainData = {};
  today = new Date();
  currencyFormat: string;
  barData = [];
  barKey = '';
  labelMappings = [];

  screenWidth: number;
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
        this.mappings.forEach(item => {
          this.resultData[item.value] = '';
          if (!item.isMain) {
            this.barData[item.label.toLowerCase()] = 0;
          }
          if (item.isBar) {
            this.barKey = item.label.toLowerCase();
          }
        })
        this.labelMappings = this.mappings.filter(item => !item.isMain);
        this.getData(changes.summaryData.currentValue);
      }
    }
  }

  getWidth(summaryData) {
    let data = {};

    this.mappings.forEach(item => {
      data[item.label.toLowerCase()] = summaryData[item.value];
    })

    let max = 0;
    for (let d in data) {
      if (data[d] >= max) {
        max = data[d];
      }
    }
    if (max > 0) {
      Object.keys(this.barData).forEach(key => {
        this.barData[key] = Math.round((Number(data[key]) / max) * 100);
      });
    }
  }

  getData(summaryData) {
    this.getWidth(summaryData);
    let max_currency = Math.max.apply(null, Object.values(summaryData));
    max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);

    Object.keys(this.resultData).forEach(key => {
      this.resultData[key] = Number(NumberFormat.nFormatter(summaryData[key], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    })

    let mainIndex = this.mappings.findIndex(item => item.isMain);
    this.mainData = {...this.mappings[mainIndex]};
    this.mainData['sum'] = this.resultData[this.mappings[mainIndex].value];

    setTimeout(res => {
      this.initialLoad = true;
    }, 200);
  }


  // setArrowPosition() {
  //   if (this.target) {
  //     let targetStyle = window.getComputedStyle(this.target.nativeElement, null);
  //     let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
  //     this.targetArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
  //   }
  //   if (this.booked) {
  //     let targetStyle = window.getComputedStyle(this.booked.nativeElement, null);
  //     let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
  //     this.bookedArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
  //     if (this.barData['booked'] === this.barData['target']) {
  //       this.targetArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
  //     }
  //   }
  //   if (this.projection) {
  //     let targetStyle = window.getComputedStyle(this.projection.nativeElement, null);
  //     let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
  //     this.projectionArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
  //   }
  //   if (this.bookedProjection) {
  //     let targetStyle = window.getComputedStyle(this.bookedProjection.nativeElement, null);
  //     let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
  //     this.projectionArrow.nativeElement.setAttribute('style', 'right:' + (right - 2.5) + 'px');
  //   }
  // }

  // getMargin() {
  //   return ((32.5 - ((this.salesBookedValueLength - 6) * 6)).toString().concat('px'));
  // }
} 