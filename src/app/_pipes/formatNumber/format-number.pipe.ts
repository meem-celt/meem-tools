import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from '../../_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Pipe({
  name: 'formatNumber'
})
export class FormatNumberPipe implements PipeTransform {
  locales = {
      'en-IN':{
          'crore':{
              'longForm': 'Crore',
              'shortForm': 'Cr',
              'limit': 10**7
          },
          'lakh':{
              'longForm': 'Lakh',
              'shortForm': 'L',
              'limit': 10**5
          },
          'thousand':{
              'longForm': 'Thousand',
              'shortForm': 'K',
              'limit': 10**3
          },
      },
      'en-US':{
          'billion':{
              'longForm': 'Billion',
              'shortForm': 'B',
              'limit': 10**9
          },
          'million':{
              'longForm': 'Million',
              'shortForm': 'M',
              'limit': 10**6
          },
          'thousand':{
              'longForm': 'Thousand',
              'shortForm': 'K',
              'limit': 10**3
          },
      }
  }
  currency="";
  locale="";
  decimalsFormat: number;

  constructor(private preferences: PrefrencesService, private utilService: UtilsService) {
      this.preferences.getPreferences().subscribe(result => {
        let currency_index = result.findIndex(x => x['name'] ==="currency");
        let locale_index = result.findIndex(x => x['name'] ==="currency_locale");
        let decimals_locale_index = result.findIndex(x => x['name'] ==="decimals_locale");
        if(result[currency_index] && result[locale_index]){
          this.currency = result[currency_index]['value'];
          this.locale = result[locale_index]['value'];
          this.decimalsFormat = result[decimals_locale_index]['value'];
        }
      });
  }


  transform(number: number | string, locale: string, options: any): any {
    var suffix = '';
    var suffixForm = ('suffixForm' in options)?options['suffixForm']:'short';
    var suffixSelected = false;
    options.maximumFractionDigits = options?.maximumFractionDigits ?? this.decimalsFormat;
    if(!locale){
      locale = this.locale;
    }
    if((number.toString()).includes(',')) {
      // check if number includes comma and remove it
      number = number.toString().replace(/,/g, '');
    }
    number = Number(number);
    if('style' in options && options['style'] == 'currency' && (!('currency' in options) || !options['currency'])){
      options['currency'] = this.currency;
    }
    if (isNaN(number)) {
      number = 0;
    }
    if ('suffix' in options && options['suffix']) {
        var absNumber = Math.abs(number)
        if (!(locale in this.locales)) {
            locale = 'en-IN';
        }
         
        if((options['currency'] && options['currency'] != 'INR')) {
          locale = 'en-US';
        }
        let localeDict = this.locales[locale]
        if ('suffixType' in options && options['suffixType'] in localeDict) {
            localeDict = Object.keys(localeDict).filter(key=>[options['suffixType']].includes(key)).reduce((obj, key)=>{obj[key] = localeDict[key]; return obj;}, {});
            suffixSelected = true;
        }
        for (let key in localeDict){
            if (suffixSelected || (absNumber >= localeDict[key]['limit'])) {
                absNumber = absNumber/localeDict[key]['limit'];
                if (suffixForm == 'long'){
                    suffix = localeDict[key]['longForm'];
                }
                else if (suffixForm == 'short'){
                    suffix = localeDict[key]['shortForm'];
                }
                break;
            }
        }
        if(number){
          number = (number/Math.abs(number))*absNumber;
        }
    }
    options['currencyDisplay'] = 'code';
    return this.utilService.getcommaSeparatedNumber(number, locale, options) + ' ' + suffix;
  }
}
