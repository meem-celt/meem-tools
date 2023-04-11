import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { getCurrencySymbol } from '@angular/common';

@Pipe({
  name: 'formatNumberCommas'
})
export class FormatNumberCommasPipe implements PipeTransform {
  currencyPrefix: string;
  currencyLocale: string;
  numberLocale: string;

  constructor(
    private util: UtilsService,
    private preferences: PrefrencesService
    ) {
      this.preferences.getPreferences().subscribe(result => {
        const currency_index = result.findIndex(x => x['name'] ==="currency");
        const currency_locale_index = result.findIndex(x => x['name'] ==="currency_locale");
        const number_locale_index = result.findIndex(x => x['name'] ==="number_locale");
        if(result[currency_index] && result[currency_locale_index] && result[number_locale_index]) {
            this.currencyPrefix = result[currency_index]['value'];
            this.currencyLocale = result[currency_locale_index]['value'];
            this.numberLocale = result[number_locale_index]['value'];
        }
      });
    }

  transform(value: any, options?: any): any {
    value = value? parseFloat(value.toString().replace(',', '')) : 0;
    if (isNaN(value)) {
      value = 0;
    }
    const type  = options?.type;
    let formattedValue = value;
    let currencySymbol = '';
    switch(type) {
      case 'currency':
        options.currency = options?.currency || this.currencyPrefix;
        currencySymbol = getCurrencySymbol(options.currency,'narrow');

        if(options.currency == "INR") {
          formattedValue = this.util.getcommaSeparatedNumber(value, 'en-IN', options);
        } else {
          formattedValue = this.util.getcommaSeparatedNumber(value, this.numberLocale, options);
        }

        formattedValue = currencySymbol + ' ' + formattedValue;
        break;
      
      case 'percentage':
        formattedValue += '%';
        break;

      case 'number':
        formattedValue = this.util.getcommaSeparatedNumber(value, this.numberLocale, options);
        break;
      
      case 'revenue':
        formattedValue = this.util.getcommaSeparatedNumber(value, this.currencyLocale, options);
        break;

      default:
        formattedValue = this.util.getcommaSeparatedNumber(value, this.numberLocale, options);
    }

    return formattedValue
  }

}
