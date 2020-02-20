import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'nonAjaxSearch'
})
export class NonAjaxSearchPipe implements PipeTransform {

  transform(items: any[], searchText: string): any {
    if(!items) return [];
        if(!searchText) return items;
        searchText = searchText.toLowerCase();
        return items.filter( it => {
          var exists = Object.keys(it).some(function(k) {
            if (it[k]) {
              return it[k].toString().toLowerCase().includes(searchText);
            } else {
              return false;
            }
          });
          return exists;
        });
  }

}
