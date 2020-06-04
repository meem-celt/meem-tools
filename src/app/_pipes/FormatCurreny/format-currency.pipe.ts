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


  transform(number: any): any {
    if (this.currencyPrefix) {
      if (number) {
        const num = number.replace(/[^0-9\.]+/g,"");
        const suffix = number.split(num);
        number = num.toLocaleString(this.currencyLocale, {
          maximumFractionDigits: 2,
          currency: this.currencyPrefix
        });
        return this.currencyPrefix.concat(' ', number.toString(), ' ', suffix[1]);
      }
    } else {
      setTimeout(() => {
        this.transform(number);
      }, 500);
    }
  }

}
