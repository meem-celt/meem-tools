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


  transform(number: any, args = null): any {
    if (this.currencyLocale && this.currencyPrefix) {
      if (number) {
        if (typeof number === "number") {
          number = number.toString();
        }
        number = number.replaceAll(",", '');
        const isNegative = Number(number.replace(/[^0-9\.-]+/g,"")) < 0 ? true : false;
        const num = number.replace(/[^0-9\.]+/g,"");
        const suffix = number.split(num);
        number = num.toLocaleString(this.currencyLocale, {
          maximumFractionDigits: 2,
          currency: this.currencyPrefix
        });
        if (args) {
          return (isNegative ? '- ' : '') + args.concat(' ', number.toString(), ' ', suffix[1] ? suffix[1] : '');
        } else {
          return (isNegative ? '- ' : '') + this.currencyPrefix.concat(' ', number.toString(), ' ', suffix[1] ? suffix[1] : '');
        }
      } else {
        if (number == '' && number !== 0) {
          return this.currencyPrefix.concat(' ', "");
        } else {
          return this.currencyPrefix.concat(' ', "0");
        }
      }
    } else {
      setTimeout(() => {
        this.transform(number, args);
      }, 500);
    }
  }

}
