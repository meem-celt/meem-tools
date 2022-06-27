import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filter'
})
export class FilterPipe implements PipeTransform {

  transform(items: any[], searchText: string): any {
    if (!items) return [];
    if (!searchText) return items;
    searchText = searchText.toLowerCase();
    items = items.filter(it => {
      var exists = Object.keys(it).some(function (k) {
        if (it[k]) {
          return it[k].toString().toLowerCase().includes(searchText) ? true : false;
        }
      });
      return exists;
    });
    if (items.length === 0) {
      return [-1];
    } else {
      return items;
    }
  }

}
