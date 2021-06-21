import { Injectable } from '@angular/core';
import { ClientNameConventionService } from './clientNameConvention.service';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  constructor(private clientNameService: ClientNameConventionService) { }

  // getClientNameConventions(element) {
  //   this.clientNameService.getClientNameConventions().subscribe(result => {
  //     if (result && Array.isArray(result)) {
  //       const index = result.findIndex(el => el.identifiers.toLowerCase() === element.name.toLowerCase());
  //       if (index >= 0) {
  //         element['name'] = result[index]['value'].toString();
  //       }
  //     }
  //     return element;
  //   });
  // }

  checkForClientNameConvention() {
    let clientNameConvention = [];
    this.clientNameService.getClientNameConventions().subscribe(result => {
      if (result && Array.isArray(result)) {
        clientNameConvention = result;
      }
    });
    return clientNameConvention;
  }

  setClientNameConvention(clientNameConventions,name) {
    if(clientNameConventions && clientNameConventions.length > 0) {
      const index = clientNameConventions.findIndex(el => el.identifiers.toLowerCase() === name.toLowerCase());
      if (index >= 0) {
        return clientNameConventions[index]['value'].toString();
      }  
    }
  }
}
