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

  transform(value: unknown, options?: any): unknown {
    value = value || 0;
    const type  = options?.type;
    let formattedValue = value;
    let currencySymbol = '';
    switch(type) {
      case 'currency':
        const currency = options?.currency || this.currencyPrefix;
        currencySymbol = getCurrencySymbol(options?.currency,'narrow');

        if(currency == "INR") {
          currencySymbol = getCurrencySymbol('INR','narrow');
          formattedValue = this.util.getcommaSeparatedNumber(value, 'en-IN');
        } else {
          formattedValue = this.util.getcommaSeparatedNumber(value, this.numberLocale);
        }

        formattedValue = currencySymbol + ' ' + formattedValue;
        break;
      
      case 'percentage':
        formattedValue += '%';
        break;

      case 'number':
        formattedValue = this.util.getcommaSeparatedNumber(value, this.numberLocale);

      default:
        formattedValue = this.util.getcommaSeparatedNumber(value, this.numberLocale);
    }

    return formattedValue
  }

}
