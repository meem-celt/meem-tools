import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';

@Pipe({
  name: 'numberFormat'
})
export class NumberFormatPipe implements PipeTransform {

  currency="";
  locale="";

  constructor(private preferences: PrefrencesService) {
      this.preferences.getPreferences().subscribe(result => {
        let currency_index = result.findIndex(x => x['name'] ==="currency");
        let locale_index = result.findIndex(x => x['name'] ==="currency_locale");
        if(result[currency_index] && result[locale_index]){
          this.currency = result[currency_index]['value'];
          this.locale = result[locale_index]['value'];
        }
      });
  }


  transform(number: number, digits= 0): any {
    const formattedNumber = NumberFormat.nFormatter(number, digits, this.locale);
    return formattedNumber['value'] + ' ' + formattedNumber['symbol'];
  }

}
