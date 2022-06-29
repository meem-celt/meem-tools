import { Component } from '@angular/core';

@Component({
  selector: 'parent-app',
  template: ''
})
export class ParentComponent {

  constructor() { }

  getAppendedData(results, appendingData) {
    if (results && appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['parentField']] && x[appendingData['parentField']][appendingData['field']] ? x[appendingData['parentField']][appendingData['field']] + ' - ' + x['name'] : x['name']);
    } else if (results && !appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['field']] ? x[appendingData['field']] + ' - ' + x['name'] : x['name']);
    }
    return results;
  }
}
