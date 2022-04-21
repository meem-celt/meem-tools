import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from '../../_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';

@Pipe({
  name: 'numberFormat'
})
export class NumberFormatPipe implements PipeTransform {
  currency="";
  locale="";
  number="";

  constructor(private preferences: PrefrencesService) {
      this.preferences.getPreferences().subscribe(result => {
        let currency_index = result.findIndex(x => x['name'] ==="currency");
        let locale_index = result.findIndex(x => x['name'] ==="currency_locale");
        let number_index = result.findIndex(x => x['name'] ==="number_locale");
        if(result[currency_index] && result[locale_index] && result[number_index]){
          this.currency = result[currency_index]['value'];
          this.locale = result[locale_index]['value'];
          this.number = result[number_index]['value']
        }
      });
  }


  transform(number: number, digits = 0, locale?: string, si = null): any {
    if (locale) {
      this.locale = locale;
    }
    const formattedNumber = NumberFormat.nFormatter(Number.isNaN(Number(number)) ? 0 : number, digits, this.locale, si);
    return Number.isNaN(Number(formattedNumber)) && formattedNumber['value'] && formattedNumber['symbol'] ? formattedNumber['value'] + ' ' + formattedNumber['symbol'] : formattedNumber;
  }    

}
