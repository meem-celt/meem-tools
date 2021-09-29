import { Component, HostListener, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { BulkService } from '../_service/bulkprocess.service';

@Component({
  selector: 'bulk-wizard',
  templateUrl: './bulk-wizard.component.html',
  styleUrls: ['./bulk-wizard.component.scss'],
  host: {
    class: 'h-100'
  }
})
export class BulkWizardComponent implements OnInit, OnDestroy {
  @Input() name: string;
  @Input() id;
  @Input() isConfigDisabled:Boolean;
  @Input() errorMessage;

  wizardTitle: string;
  wizardTabs: any;
  initialValue: any;
  lineItemUrl: string;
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
  populated = false;
  wizardData: any;
  dataTableHeight: string;
  targetingType: string;
  isFormSubmitted = false;
  tabChangeFlag  = true;
  changeTabFlag = 0;
  sessionStorageUpdate = false;
  modalSubscription;
  successCount = 0;
  errorCount = 0;
  LineItemCount = 0;
  isProcessing = false;
  isCentPercentComplete = false;

  constructor(private modalService: BsModalService,
    private snackBarService: SnackbarService,
    private router: Router,
    private service: ApiService,
    private utilService: UtilsService,
    private dataShare: DataShareService) {
  }

  ngOnInit(): void {
    this.getTabs(this.name);
    this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
    document.querySelector("body").style.overflow = "hidden";
  }


  isAtCentPecent(value){
    this.isProcessing = !value;
    this.isCentPercentComplete=value;
  }

  openModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {}
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.ngOnDestroy();
          }
        }
      ]
    });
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
        this.service.getBaseURL(`${this.wizardData['meta']['customGetURL']}${this.id}/?show_all_fields=true&depth=1`).subscribe(result => {
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
          this.sessionStorageUpdate = true;
        })
      } else {
        this.service.getBaseURL(`${this.wizardData['url']}${this.id}/?show_all_fields=true&depth=1`).subscribe(result => {
          sessionStorage.setItem("wizard", JSON.stringify(result));
          sessionStorage.setItem("wizardProcessed", JSON.stringify(result));
          this.sessionStorageUpdate = true;
        })
      }
    } else {
      sessionStorage.setItem("wizard", JSON.stringify({}));
      sessionStorage.setItem("wizardProcessed", JSON.stringify({}));
      this.sessionStorageUpdate = true;
    }
    this.updateDisplayData();
    setTimeout(() => {
      this.loaded = true;
    }, 1000);
  }


  handleTabChanged(jump) {
    this.changeTabFlag = jump;
    this.isProcessing = true;  
    this.submit += 1;
    this.jump += jump;
    // if (this.activeTabIndex != 0) {
      //   setTimeout(() => {
        //     this.changeTab(true);
        //   }, 50);
        // }
        setTimeout(() => {
          this.isProcessing = false;
          this.changeTabFlag = 0;
    }, 1500);
  }

  changeTab($event) {
    this.tabChangeFlag = false;
    this.loaded = false;
    this.changeTabFlag = 0;
    this.activeTabIndex = this.jump;
    this.activeWizardTab = this.wizardTabs[this.activeTabIndex];
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("title")) {
      this.title = this.activeWizardTab.meta['title'];
    } else {
      this.title = null;
    }

    setTimeout(() => {
      this.tabChangeFlag = true;
      this.loaded = true;
    });
      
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

  overrideSubmitURL(event) {
    if (this.wizardData && this.wizardData.hasOwnProperty('url')) {
      this.wizardData['url'] = event;
    }
  }

  submitWizard() {
    console.log("submit")
    this.isProcessing = true;
    if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty('meta')) {
      const rawData = JSON.parse(sessionStorage.getItem('wizard'));
      const data = JSON.parse(sessionStorage.getItem('wizardProcessed'));
      let bulkService = new BulkService(this.service, this.dataShare);
      bulkService.processData(this.activeWizardTab.meta, data, rawData);
    }
  }

  // submitWizard() {
  //   if (this.wizardData && this.wizardData['url']) {
  //     this.isFormSubmitted = true;
  //     let url = this.wizardData['url'];
  //     const data = JSON.parse(sessionStorage.getItem('wizardProcessed'));
  //     data['is_package_public'] = data['is_package_public'] == 9 ? false : true;

      
  //     if (this.id) {
  //       let putFormData = {id: parseInt(this.id, 0)};
  //       let fieldsProcessed = JSON.parse(sessionStorage.getItem("fieldsProcessed"));
        
  //       if(fieldsProcessed && Array.isArray(fieldsProcessed) && fieldsProcessed.length > 0) {
  //         fieldsProcessed.forEach(key => {
  //             if(data.hasOwnProperty(key)) {
  //               putFormData[key] = data[key];
  //             }
  //         });
  //       }
        
  //       if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['includeParamsInUrl']) {
  //         url = url + this.id;
  //       }
  
  //       if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['changeParamForSubmit']) {
  //         this.wizardData['meta']['changeParamForSubmit'].forEach(el => {
  //           if (el['matches']) {
  //             let id;
  //             if (typeof putFormData[el['matches']['key']] === 'object') {
  //               id = putFormData[el['matches']['key']]['id']
  //             } else {
  //               id = putFormData[el['matches']['key']]
  //             }
  //             if (el['matches']['value'] === id) {
  //               if (el['value']) {
  //                 putFormData[el['value']] = putFormData[el['key']]
  //                 delete putFormData[el['key']];
  //               } else {
  //                 delete putFormData[el['key']];
  //               }
  //             }
  //           } else {
  //             putFormData[el['value']] = putFormData[el['key']]
  //             delete putFormData[el['key']];
  //           }
  //         })

  //         // If you need to use patch API for update, pass this in meta.
  //         if (this.wizardData['meta']['usePatchForEdit']) {
  //           this.service.patchFormDataBaseURL(url, '', putFormData).subscribe(result => {
  //             if (result) {
  //               this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
  //               this.lineItemSubmitWizard();
  //               this.ngOnDestroy();
  //               this.router.navigate([this.wizardRedirectionURL]).then(() => {
  //                 window.location.reload();
  //               });
  //             }
  //           }, (error) => {
  //             this.isFormSubmitted = false;
  //             this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
  //           });
  //         } else {
  //           this.service.putFormDataBaseURL(url, '', putFormData).subscribe(result => {
  //             if (result) {
  //               this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
  //               this.lineItemSubmitWizard();
  //               this.ngOnDestroy();
  //               this.router.navigate([this.wizardRedirectionURL]).then(() => {
  //                 window.location.reload();
  //               });
  //             }
  //           }, (error) => {
  //             this.isFormSubmitted = false;
  //             this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
  //           });
  //         }
  //       } else {
  //         if (this.wizardData['meta']['usePatchForEdit']) {
  //           this.service.patchFormDataBaseURL(url, '', putFormData).subscribe(result => {
  //             if (result) {
  //               this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
  //               this.lineItemSubmitWizard();
  //               this.ngOnDestroy();
  //               this.router.navigate([this.wizardRedirectionURL]).then(() => {
  //                 window.location.reload();
  //               });
  //             }
  //           }, (error) => {
  //             this.isFormSubmitted = false;
  //             this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
  //           });
  //         } else {
  //           this.service.putFormDataBaseURL(url, '', putFormData).subscribe(result => {
  //             if (result) {
  //               this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
  //               this.lineItemSubmitWizard();
  //               this.ngOnDestroy();
  //               this.router.navigate([this.wizardRedirectionURL]).then(() => {
  //                 window.location.reload();
  //               });
  //             }
  //           }, (error) => {
  //             this.isFormSubmitted = false;
  //             this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
  //           });
  //         }
  //       }
  //     } else {
  //       let postFormData = data;
  //       if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['changeParamForSubmit']) {
  //         this.wizardData['meta']['changeParamForSubmit'].forEach(el => {
  //           if (el['matches']) {
  //             let id;
  //             if (typeof postFormData[el['matches']['key']] === 'object') {
  //               id = postFormData[el['matches']['key']]['id']
  //             } else {
  //               id = postFormData[el['matches']['key']]
  //             }
  //             if (el['matches']['value'] === postFormData[el['matches']['key']]) {
  //               if (el['value']) {
  //                 postFormData[el['value']] = postFormData[el['key']]
  //                 delete postFormData[el['key']];
  //               } else {
  //                 delete postFormData[el['key']];
  //               }
  //             }
  //           } else {
  //             postFormData[el['value']] = postFormData[el['key']]
  //             delete postFormData[el['key']];
  //           }
  //         })
  //         this.service.postBaseURL(url, postFormData).subscribe(result => {
  //           if (result) {
  //             this.utilService.setToast(`${this.wizardTitle} created successfully`,'success');
  //             this.lineItemSubmitWizard();
  //             this.ngOnDestroy();
  //             this.router.navigate([this.wizardRedirectionURL]).then(() => {
  //               window.location.reload();
  //             });
  //           }
  //         }, (error) => {
  //           this.isFormSubmitted = false;
  //           this.utilService.setToast(`${this.wizardTitle} could not be created`,'error');
  //         });
  //       } else {
  //         this.service.postBaseURL(url, postFormData).subscribe(result => {
  //           if (result) {
  //             this.utilService.setToast(`${this.wizardTitle} created successfully`,'success');
  //             this.lineItemSubmitWizard();
  //             this.ngOnDestroy();
  //             this.router.navigate([this.wizardRedirectionURL]).then(() => {
  //               window.location.reload();
  //             });
  //           }
  //         }, (error) => {
  //           this.isFormSubmitted = false;
  //           this.utilService.setToast(`${this.wizardTitle} could not be created`,'error');
  //         });
  //       }
  //     }
  //   }
  // }

  lineItemSubmitWizard() {
    if (this.lineItemUrl) {
      const dataArr = JSON.parse(sessionStorage.getItem('wizardProcessedLineItems'));
      this.LineItemCount = dataArr.length;

      for (let i = 0; i < dataArr.length; i++) {
        const data = dataArr[i];
        let url = this.lineItemUrl;
        
        if (data['id']) {
          let putFormData = {id: parseInt(this.id, 0)};
          
          if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['includeParamsInUrl']) {
            url = url + this.id;
          }
    
          if (this.wizardData['meta']['usePatchForEdit']) {
            this.service.patchFormDataBaseURL(url, '', putFormData).subscribe(result => {
              if (result) {
              }
            }, (error) => {
              this.isFormSubmitted = false;
            });
          } else {
            this.service.putFormDataBaseURL(url, '', putFormData).subscribe(result => {
              if (result) {
              }
            }, (error) => {
              this.isFormSubmitted = false;
            });
          }
            
        } else {
          let postFormData = data;

          this.service.postBaseURL(url, postFormData).subscribe(result => {
            if (result) {
            }
          }, (error) => {
            this.isFormSubmitted = false;
          });
        }
      }
    }
  }

  removeKeyValueFromPatchData(putFormData) {
    if (this.wizardData['meta']['params']) {
      this.wizardData['meta']['params'].forEach(param => {
        delete putFormData[param];
      });
    }
    return putFormData;
  }

  submitUpdated() {
    this.submit += 1;
  }

  @HostListener('contextmenu', ['$event'])
  onRightClick(event) {
    event.preventDefault();
  }

  ngOnDestroy() {
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    document.querySelector("body").style.overflow = "auto";
    sessionStorage.removeItem("wizard");
    sessionStorage.removeItem("wizardProcessed");
    sessionStorage.removeItem("fieldsProcessed");
    sessionStorage.removeItem("wizardLineItems");
    sessionStorage.removeItem("wizardProcessedLineItems");
    sessionStorage.removeItem("wizardValidations");
    this.dataShare.setTabChanged(true);
    this.modalService.hide(14);
  }
}