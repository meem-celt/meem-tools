import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'wizard',
  templateUrl: './wizard.component.html',
  styleUrls: ['./wizard.component.scss'],
  host: {
    class: 'h-100'
  }
})
export class WizardComponent implements OnInit, OnDestroy {
  @Input() name: string;
  @Input() id: number;
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;

  wizardTitle: string;
  wizardTabs: any;
  wizardRedirectionURL: string;
  displayData = {};
  activeWizardTab: any;
  server: string = '';
  activeTabIndex: number = 0;
  jump: number = 0;
  caption: string = "Enter Details";
  submit = 0;
  loaded = false;
  title = "";
  isFormValid = false;
  wizardData: any;
  dataTableHeight: string;
  targetingType: string;

  changeTabFlag = 0;

  constructor(private modalService: BsModalService,
    private snackBarService: SnackbarService,
    private router: Router,
    private service: ApiService) {
  }

  ngOnInit(): void {
    this.getTabs(this.name);
    this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
  }

  closeModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  confirmModalCloseFunc() {
    this.ngOnDestroy();
  }

  openModal() {
    // this.modalService.show(this.wizardModal, { id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard', ignoreBackdropClick: true, keyboard: false });
  }

  getTabs(pageName) {
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardData = result[0];
        this.wizardTitle = result[0]['title'];
        this.wizardTabs = result[0].tab;
        this.wizardRedirectionURL = result[0].redirectionURL;
        this.targetingType = result[0]['meta'] && result[0]['meta']['type'] ? result[0]['meta']['type'] : ''
        this.changeTab(true);
        this.setWizardData();
      }
    });
  }

  setWizardData() {
    if (this.id) {
      if (this.wizardData['meta'] && this.wizardData['meta']['customGetURL']) {
        this.service.getBaseURL(`${this.wizardData['meta']['customGetURL']}${this.id}/?show_all_fields=true`).subscribe(result => {
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
        })
      } else {
        this.service.getBaseURL(`${this.wizardData['url']}${this.id}/?show_all_fields=true`).subscribe(result => {
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
        })
      }
    } else {
      sessionStorage.setItem("wizard", JSON.stringify({}));
      sessionStorage.setItem("wizardProcessed", JSON.stringify({}));
    }
    this.updateDisplayData();
    this.loaded = true;
  }

  handleTabChanged(jump) {
    this.changeTabFlag = jump;
    this.submit += 1;
    this.jump += jump;
    setTimeout(() => {
      this.changeTabFlag = 0;
    }, 1500);
  }

  populateFromMetadataHandler(value) {
    switch (value['key']) {
      case 'lineItem':
        let wizard = JSON.parse(sessionStorage.getItem("wizard"));
        let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));

        this.service.getLineItem(value['id'], `?depth=1&server_id=${wizard['server']['id']}&show_all_fields=true`).subscribe(result => {
          let formattedResult = { ...result };
          delete formattedResult['id'];
          wizard = { ...wizard, ...formattedResult };
          wizardProcessed = { ...wizardProcessed, ...formattedResult };
          sessionStorage.setItem("wizard", JSON.stringify(wizard));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
        })
        this.updateDisplayData();
        this.loaded = true;
        break;
    }
  }

  changeTab($event) {
    if (this.activeTabIndex === (this.wizardTabs.length - 1) && this.changeTabFlag === 1) {
      this.submitWizard();
    } else {
      this.changeTabFlag = 0;
      this.activeTabIndex = this.jump;
      this.activeWizardTab = this.wizardTabs[this.activeTabIndex];
      if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("title")) {
        this.title = this.activeWizardTab.meta['title'];
      } else {
        this.title = null;
      }
    }
    this.updateDisplayData();
  }

  updateDisplayData() {
    this.displayData = JSON.parse(sessionStorage.getItem('wizard'));
  }

  get keyValue() {
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta') && this.activeWizardTab['meta'].hasOwnProperty('getkey')) {
      const key = this.activeWizardTab['meta']['getKey'];
      const data = JSON.parse(sessionStorage.getItem("wizard"));
      if (data && data.hasOwnProperty(key)) {
        return data[key];
      }
    }
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta') && this.activeWizardTab['meta'].hasOwnProperty('getProcessedkey')) {
      const key = this.activeWizardTab['meta']['getProcessedkey'];
      const data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
      if (data && data.hasOwnProperty(key)) {
        return data[key];
      }
    }
    return undefined;
  }

  submitWizard() {
    if (this.wizardData && this.wizardData['url']) {
      const url = this.wizardData['url'];
      const data = sessionStorage.getItem('wizardProcessed');
      if (this.id) {

        // Pass ID as parameter in body
        let putFormData = JSON.parse(data);
        putFormData = { ...putFormData, id: this.id };

        if(this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['isExcludeParams']) {
          this.removeKeyValueFromPatchData(putFormData);
        }
        
        if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['changeParamForSubmit']) {
          this.wizardData['meta']['changeParamForSubmit'].forEach(el => {
            putFormData[el['value']] = putFormData[el['key']]
            delete putFormData[el['key']];
          })

          // If you need to use patch API for update, pass this in meta.
          if (this.wizardData['meta']['usePatchForEdit']) {
            this.service.patchFormDataBaseURL(url, '', putFormData).subscribe(result => {
              if (result) {
                this.snackBarService.add({
                  msg: `${this.wizardTitle} Updated Successfully`,
                  timeout: 5000,
                  action: [{
                    text: "Close",
                    onClick: (snack) => {
                      this.snackBarService.remove(snack);
                    }
                  }]
                });
                setTimeout(() => {
                  this.ngOnDestroy();
                  this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
                    window.location.reload();
                  });
                }, 5000);
              }
            }, (error) => {
              console.log(error);
              this.snackBarService.add({
                msg: `${this.wizardTitle} Could Not Be Updated`,
                timeout: 5000,
                action: [{
                  text: "Close",
                  onClick: (snack) => {
                    this.snackBarService.remove(snack);
                  }
                }]
              });
            });
          } else {
            this.service.putFormDataBaseURL(url, '', putFormData).subscribe(result => {
              if (result) {
                this.snackBarService.add({
                  msg: `${this.wizardTitle} Updated Successfully`,
                  timeout: 5000,
                  action: [{
                    text: "Close",
                    onClick: (snack) => {
                      this.snackBarService.remove(snack);
                    }
                  }]
                });
                setTimeout(() => {
                  this.ngOnDestroy();
                  this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
                    window.location.reload();
                  });
                }, 5000);
              }
            }, (error) => {
              console.log(error);
              this.snackBarService.add({
                msg: `${this.wizardTitle} Could Not Be Updated`,
                timeout: 5000,
                action: [{
                  text: "Close",
                  onClick: (snack) => {
                    this.snackBarService.remove(snack);
                  }
                }]
              });
            });
          }
        } else {
          if (this.wizardData['meta']['usePatchForEdit']) {
            this.service.patchFormDataBaseURL(url, '', putFormData).subscribe(result => {
              if (result) {
                this.snackBarService.add({
                  msg: `${this.wizardTitle} Updated Successfully`,
                  timeout: 5000,
                  action: [{
                    text: "Close",
                    onClick: (snack) => {
                      this.snackBarService.remove(snack);
                    }
                  }]
                });
                setTimeout(() => {
                  this.ngOnDestroy();
                  this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
                    window.location.reload();
                  });
                }, 5000);
              }
            }, (error) => {
              console.log(error);
              this.snackBarService.add({
                msg: `${this.wizardTitle} Could Not Be Updated`,
                timeout: 5000,
                action: [{
                  text: "Close",
                  onClick: (snack) => {
                    this.snackBarService.remove(snack);
                  }
                }]
              });
            });
          } else {
            this.service.putFormDataBaseURL(url, '', putFormData).subscribe(result => {
              if (result) {
                this.snackBarService.add({
                  msg: `${this.wizardTitle} Updated Successfully`,
                  timeout: 5000,
                  action: [{
                    text: "Close",
                    onClick: (snack) => {
                      this.snackBarService.remove(snack);
                    }
                  }]
                });
                setTimeout(() => {
                  this.ngOnDestroy();
                  this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
                    window.location.reload();
                  });
                }, 5000);
              }
            }, (error) => {
              console.log(error);
              this.snackBarService.add({
                msg: `${this.wizardTitle} Could Not Be Updated`,
                timeout: 5000,
                action: [{
                  text: "Close",
                  onClick: (snack) => {
                    this.snackBarService.remove(snack);
                  }
                }]
              });
            });
          }
        }
      } else {
        this.service.postBaseURL(url, data).subscribe(result => {
          if (result) {
            this.snackBarService.add({
              msg: `${this.wizardTitle} Created`,
              timeout: 5000,
              action: [{
                text: "Close",
                onClick: (snack) => {
                  this.snackBarService.remove(snack);
                }
              }]
            });
            setTimeout(() => {
              this.ngOnDestroy();
              this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
                window.location.reload();
              });
            }, 5000);
          }
        }, (error) => {
          console.log(error);
          this.snackBarService.add({
            msg: `${this.wizardTitle} Could Not Be Created`,
            timeout: 5000,
            action: [{
              text: "Close",
              onClick: (snack) => {
                this.snackBarService.remove(snack);
              }
            }]
          });
        });
      }
    }
  }

  ngOnDestroy() {
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    sessionStorage.removeItem("wizard");
    sessionStorage.removeItem("wizardProcessed");
    this.modalService.hide(22);
    this.modalService.hide(12);
  }
}
