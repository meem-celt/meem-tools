import { Injectable } from '@angular/core';
import { ClientNameConventionService } from './clientNameConvention.service';
import { SnackbarService } from '../snackbar/service/snackbar.service';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  constructor(private clientNameService : ClientNameConventionService,
    private snackbarService : SnackbarService) { }

  checkForClientNameConvention() {
    let clientNameConvention = [];
    this.clientNameService.getClientNameConventions().subscribe(result => {
      if (result && Array.isArray(result)) {
        clientNameConvention = result;
      }
    });
    return clientNameConvention;
  }

  setClientNameConvention(name) {
    let conventionName = name;
    this.clientNameService.getClientNameConventions().subscribe(clientNameConventions => {
      if (clientNameConventions && Array.isArray(clientNameConventions)) {
        const index = clientNameConventions.findIndex(el => el.identifiers.toLowerCase() === name.toLowerCase());
        if (index >= 0) {
          conventionName =  clientNameConventions[index]['value'].toString();
        }  
      }
    });
    return conventionName;
  }

  setToast(msg) {
    this.snackbarService.add({
      msg: msg,
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();
          }
        }],
      timeout: 2000
    });
  }
}
