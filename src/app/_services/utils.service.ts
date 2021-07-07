import { Injectable } from '@angular/core';
import { ClientNameConventionService } from './clientNameConvention.service';
import { SnackbarService } from '../snackbar/service/snackbar.service';
import { ApiService } from './api.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  constructor(private clientNameService: ClientNameConventionService,
    private snackbarService: SnackbarService,
    private service: ApiService,
    public router: Router) { }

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
          conventionName = clientNameConventions[index]['value'].toString();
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

  async disableCreateorEditButton(buttonConfig, activeUrl) {
    let isDisabled = false;
    const activeRoute = this.router.url.split('/');
    const id = activeRoute[activeRoute.length - 1];
    if (buttonConfig && buttonConfig['meta'] && buttonConfig['meta']['checkIfCreateOrEditDisabled']) {
      let meta = buttonConfig['meta']['checkIfCreateOrEditDisabled'];
      const routerlist = meta['routerList'];
      if (routerlist) {
        let matchRoute = routerlist.filter(route => activeUrl === route['routeUrl']);
        if (matchRoute && matchRoute.length > 0) {
          await this.service.getBaseURL(matchRoute[0]['apiURL'] + id).toPromise().then(res => {
            if (res && res.results && res.results[0]) {
              if (!res.results[0][meta['checkField']]) {
                isDisabled = true;
                if (meta['snackbarMessage']) {
                  buttonConfig['snackbarMessage'] = meta['snackbarMessage'];
                }
              }
              return isDisabled;
            }
          }, err => {
            if (err) {
              isDisabled = false;
            }
          });
        }
      }
    }
    return isDisabled;
  }
}
