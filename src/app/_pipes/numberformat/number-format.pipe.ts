import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';

@Pipe({
  name: 'numberFormat'
})
export class NumberFormatPipe implements PipeTransform {
  locale: string;
  decimals: number;

  constructor(private preferences: PrefrencesService) {
    this.preferences.getPreferences().subscribe(result => {
      let locale_index = result.findIndex(x => x['name'] ==="currency_locale");
      let decimals_index = result.findIndex(x => x['name'] ==="decimals_locale");
      if (result[locale_index]) {
        this.locale = result[locale_index]['value'];
      }
      if (result[decimals_index]) {
        this.decimals = result[decimals_index]['value'];
      }
    });
  }

  transform(number: number, decimals = null, locale?: string, si = null): any {
    let isNegative = false;
    if (number < 0) {
      isNegative = true;
      number = Math.abs(number);
    }
    const formattedNumber = NumberFormat.nFormatter(Number.isNaN(Number(number)) ? 0 : number, decimals === null ? this.decimals : decimals, locale ? locale : this.locale, si);
    return Number.isNaN(Number(formattedNumber)) && formattedNumber['value'] ? (isNegative ? -Math.abs(formattedNumber['value']) : formattedNumber['value']) + ' ' + formattedNumber['symbol'] : formattedNumber;
  }
}
