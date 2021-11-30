import { Component } from '@angular/core';

@Component({
  selector: 'app-base',
  template: ''
})
export class BaseComponent {

  constructor() { }

  getAppendedData(results, appendingData) {
    if (results && appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['parentField']][appendingData['field']] + ' - ' + x['name']);
    } else if (results && !appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['field']] + ' - ' + x['name']);
    }
    return results;
  }
}
