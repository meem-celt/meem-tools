import { Component, Input, SimpleChanges, ViewChildren, QueryList, ChangeDetectorRef } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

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
  @Input() useCurrencyFormat;

  objectkeys = Object.keys;
  initialLoad: boolean = false;
  resultEmpty: boolean = false;
  resultData = {};
  mainData = {};
  today = new Date();
  currencyFormat: string;
  numberFormat: string;
  barData = [];
  barKey = '';
  labelMappings = [];
  mainIndex: number;

  screenWidth: number;
  salesBookedValueLength = 0;

  @ViewChildren('bar') bar!: QueryList<'bar'>;
  @ViewChildren('arrow') arrow!: QueryList<'arrow'>;

  constructor(private preference: PrefrencesService, private cdr: ChangeDetectorRef) {
    this.screenWidth = window.screen.width;
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.numberFormat = result.filter(el => el['name'] === 'number_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.summaryData && changes.summaryData.currentValue !== undefined) {
      this.resetData();
      if (Object.keys(changes.summaryData.currentValue).length > 0) {
        this.mappings.forEach(item => {
          this.resultData[item.value] = '';
          if (!item.isMain) {
            this.barData[this.convertToSnakeCase(item.label)] = 0;
          }
          if (item.isBar) {
            this.barKey = this.convertToSnakeCase(item.label);
          }
        })
        this.labelMappings = this.mappings.filter(item => !item.isMain);
        this.getData(changes.summaryData.currentValue);
      } else {
        this.initialLoad = true;
      }
    }
  }

  resetData() {
    this.initialLoad = false;
    this.barData = [];
    this.resultData = {};
    this.mainData = {};
  }

  getWidth(summaryData) {
    let data = {};
    this.mappings.forEach(item => {
      if (item && item.hasOwnProperty('isMain') && item.isMain === false) {
        data[this.convertToSnakeCase(item.label)] = summaryData[item.value];
      }
    });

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
    this.resultEmpty = false;

    this.mainIndex = this.mappings.findIndex(item => item.isMain);
    this.mainData = { ...this.mappings[this.mainIndex] };
    let currencyFormat = this.mainData['label'].includes('USD') ? 'en-US' : this.currencyFormat;
    let max_currency = Math.max.apply(null, Object.values(summaryData));
    max_currency = NumberFormat.nFormatter(max_currency, 0, currencyFormat);
    Object.keys(this.resultData).forEach(key => {
      this.resultData[key] = Number(NumberFormat.nFormatter(summaryData[key], 2, currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    });
    let main_max = Number(NumberFormat.nFormatter(summaryData[this.mappings[this.mainIndex].value], 2, currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
    this.mainData['sum'] = main_max;

    setTimeout(res => {
      this.initialLoad = true;
      this.cdr.detectChanges();
    }, 200);
  }


  setArrowPosition() {
    this.bar['_results'].forEach((item, index) => {
      let targetStyle = window.getComputedStyle(item.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.arrow['_results'][index].nativeElement.setAttribute('style', 'right:' + (right - 1.5) + 'px');
    })
  }

  convertToSnakeCase(str) {
    let n = str.length;
    let str1 = "";
    for (let i = 0; i < n; i++) {
        if (str[i] === ' ')
          str1 = str1 + '_';
        else
          str1 = str1 + (str[i]).toLowerCase();
    }
    return str1;
  }
} 