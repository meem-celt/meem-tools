import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { getCurrencySymbol } from '@angular/common';

@Pipe({
  name: 'formatNumberCommas'
})
export class FormatNumberCommasPipe implements PipeTransform {
  currencyPrefix: string;
  numberLocale: string;
  decimalsFormat: number;
  indianFormatCurrencies = ['INR', 'PKR', 'BDT', 'LKR', 'NPR', 'MMK', 'BTN'];

  constructor(
    private util: UtilsService,
    private preferences: PrefrencesService
    ) {
      this.preferences.getPreferences().subscribe({ next: result => {
        const currency_index = result.findIndex(x => x['name'] ==="currency");
        const number_locale_index = result.findIndex(x => x['name'] ==="number_locale");
        const decimals_locale_index = result.findIndex(x => x['name'] ==="decimals_locale");
        if (result[currency_index] && result[number_locale_index] && result[decimals_locale_index]) {
          this.currencyPrefix = result[currency_index]['value'];
          this.numberLocale = result[number_locale_index]['value'];
          this.decimalsFormat = result[decimals_locale_index]['value'];
        }
      }, error: error => {}});
    }

  transform(value: any, options?: any): any {
    value = value ? parseFloat(value.toString().replace(',', '')) : 0;
    if (isNaN(value)) {
      value = 0;
    }
    value = Number(value.toFixed(this.decimalsFormat));
    const type = options?.type;
    let numberFormat = this.numberLocale;
    if (type === 'currency') {
      options.currency = options?.currency ? options.currency : this.currencyPrefix;
      numberFormat = this.indianFormatCurrencies.includes(options.currency) ? 'en-IN' : 'en-US'
    }
    let formattedValue = this.util.getcommaSeparatedNumber(value, numberFormat, options);
    if (!options?.noDecimals) {
      formattedValue = this.util.appendDecimals(formattedValue, this.decimalsFormat);
    }

    switch(type) {
      case 'currency':
        let currencySymbol = getCurrencySymbol(options.currency, 'narrow');
        formattedValue = currencySymbol + ' ' + formattedValue;
        break;
      case 'percentage':
        formattedValue = value + '%';
        break;
    }

    return formattedValue
  }
}
