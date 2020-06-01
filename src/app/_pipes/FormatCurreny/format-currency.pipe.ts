import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from '../../_services/preferences.service';

@Pipe({
  name: 'formatCurrency'
})
export class FormatCurrencyPipe implements PipeTransform {
  currencyPrefix: string;
  currencyLocale: string;
  constructor(private preferences: PrefrencesService) {
      this.preferences.getPreferences().subscribe(result => {
        const currency_index = result.findIndex(x => x['name'] ==="currency");
        const locale_index = result.findIndex(x => x['name'] ==="currency_locale");
        if(result[currency_index] && result[locale_index]) {
            this.currencyPrefix = result[currency_index]['value'];
            this.currencyLocale = result[locale_index]['value'];
        }
      });
  }


  transform(number: number): any {
    if (this.currencyPrefix) {
      return this.currencyPrefix + ' ' + number.toLocaleString(this.currencyLocale, {
        maximumFractionDigits: 2,
        currency: this.currencyPrefix
      });
    } else {
      setTimeout(() => {
        this.transform(number);
      }, 500);
    }
  }

}
