import { Input } from '@angular/core';
import { HostListener } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-wizard-main',
  templateUrl: './wizard-main.component.html',
  styleUrls: ['./wizard-main.component.scss']
})
export class WizardMainComponent implements OnInit {
  @Input() name: string;
  @Input() id;
  @Input() errorMessage:string;
  @Input() isConfigDisabled;

  wizardTitle: string;
  wizardTabs: any;
  initialValue: any;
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
  responseFromApi ;
  constructor(private modalService: BsModalService,
    private snackBarService: SnackbarService,
    private router: Router,
    private service: ApiService,
    private utilService: UtilsService,
    private dataShare: DataShareService) { }

    ngOnInit(): void {
      console.log(this.name)
      this.getTabs(this.name);
      this.dataTableHeight = document.documentElement.style.getPropertyValue('--height');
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
        this.initializeMetadataHandler();
      }, 1000);
    }
  
    handleTabChanged(jump) {
      this.changeTabFlag = jump;
      this.submit += 1;
      this.jump += jump;
      setTimeout(() => {
        this.changeTabFlag = 0;
      }, 1500);
    }
  
    initializeMetadataHandler() {
      if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("populateMetadataModal") && !this.populated && this.id) {
        let wizard = JSON.parse(sessionStorage.getItem("wizard"));
        if (wizard && wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]) {
          if (wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id']) {
            this.initialValue = wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id'];
          } else {
            this.initialValue = wizard[this.activeWizardTab.meta['populateMetadataModal']['key']];
          }
        }
      }
    }
  
    populateFromMetadataHandler(value) {
      let wizard = JSON.parse(sessionStorage.getItem("wizard"));
      let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));
  
      switch (value['key']) {
        case 'lineItem':
          this.service.getLineItem(value['id'], `?depth=1&server_id=${wizard['server']['id']}&show_all_fields=true`).subscribe(result => {
            let formattedResult = {};
            let obj = {};
            Object.keys(result).forEach(key => {
              if (result.hasOwnProperty(key) 
                    && result[key] !== null 
                    && result[key] !== undefined
                    && key !== 'name') {
                obj[key] = result[key];
              }
            });
            formattedResult = {...formattedResult, ...obj};
            delete formattedResult['id'];
            wizard = { ...wizard, ...formattedResult };
            wizardProcessed = { ...wizardProcessed, ...formattedResult };
            sessionStorage.setItem("wizard", JSON.stringify(wizard));
            sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
  
            // move tabs
            this.changeTab(true);
            this.jump = this.jump - 1;
            this.handleTabChanged(1);
          })
          break;
        default:
          this.jump = this.jump - 1;
          break;
      }
  
      this.initialValue = wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id'];
      this.updateDisplayData();
    }
  
    checkMetadataValueChange() {
      let wizard = JSON.parse(sessionStorage.getItem("wizard"));
      if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("populateMetadataModal")) {
        if (this.initialValue === (wizard[this.activeWizardTab.meta['populateMetadataModal']['key']] && wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id'])) {
          this.populated = true;
        } else if (this.initialValue === (wizard[this.activeWizardTab.meta['populateMetadataModal']['key']] && wizard[this.activeWizardTab.meta['populateMetadataModal']['key']])) {
          this.populated = true;
        } else {
          this.populated = false;
        }
      }  
    }
  
    changeTab($event) {
      this.checkMetadataValueChange();
      if (this.activeWizardTab && this.activeWizardTab.hasOwnProperty("meta") && this.activeWizardTab.meta && this.activeWizardTab.meta.hasOwnProperty("populateMetadataModal") && !this.populated) {
        let wizard = JSON.parse(sessionStorage.getItem("wizard"));
        this.dataShare.setPopulateMetadataModal({ 'isOpened': true, 'id': wizard[this.activeWizardTab.meta['populateMetadataModal']['key']]['id'], 'key': this.activeWizardTab.meta['populateMetadataModal']['key'] });
        this.populated = true;
      } else {
        if (this.activeTabIndex === (this.wizardTabs.length - 1) && this.changeTabFlag === 1) {
          this.submitWizard();
        } else {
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
  
    overrideSubmitURL(event) {
      if (this.wizardData && this.wizardData.hasOwnProperty('url')) {
        this.wizardData['url'] = event;
      }
    }

    async set(postUrlObj, url , postFormData) {
      console.log(postUrlObj)
      console.log("xdgfvhb")
      console.log(this.responseFromApi)
      let response;
      if (postUrlObj) {
        let newPostFormData;
        const getKeyFromResponse = postUrlObj['getKeyFromResponse'];
        let excludingKeysFromJSON = postUrlObj['excludingKeysFromJSON'];
        if (excludingKeysFromJSON && Array.isArray(excludingKeysFromJSON)) {
          newPostFormData = Object.entries(postFormData).filter(entery => !excludingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
        }
        if (newPostFormData) {
        await this.service.postBaseURL(url, newPostFormData).toPromise().then(result => {
            if (result) {
              response = result;
              this.utilService.setToast(`${this.wizardTitle} created successfully`, 'success');
              // setTimeout(() => {
              //   this.ngOnDestroy();
              //   this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
              //     window.location.reload();
              //   });
              // }, 5000);
              return response;
            }
          }, (error) => {
            this.responseFromApi = error;
            response = error;
            this.isFormSubmitted = false;
            this.utilService.setToast(`${this.wizardTitle} could not be created`, 'error');
            return response;
          });
        }
      }
      return response;
    }
  
   async submitWizard() {
      if (this.wizardData && this.wizardData['url']) {
        this.isFormSubmitted = true;
        let url = this.wizardData['url'];
        const data = JSON.parse(sessionStorage.getItem('wizardProcessed'));
        if (this.id) {
          // Pass ID as parameter in body
          let putFormData = {id: parseInt(this.id, 0)};
  
          let fieldsProcessed = JSON.parse(sessionStorage.getItem("fieldsProcessed"));
          fieldsProcessed.push('targetingJSON');
          if(fieldsProcessed && Array.isArray(fieldsProcessed) && fieldsProcessed.length > 0) {
            fieldsProcessed.forEach(key => {
                if(data.hasOwnProperty(key)) {
                  putFormData[key] = data[key];
                }
            });
          }
          // let putFormData = JSON.parse(data);
          // putFormData = { ...putFormData, id: parseInt(this.id, 0) };
          
          // include id in url
          if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['includeParamsInUrl']) {
            url = url + this.id;
          }
  
          // if(this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['isExcludeParams']) {
          //   this.removeKeyValueFromPatchData(putFormData);
          // }
    
          if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['changeParamForSubmit']) {
            // this.wizardData['meta']['changeParamForSubmit'].forEach(el => {
            //   if (el['matches']) {
            //     let id;
            //     if (typeof putFormData[el['matches']['key']] === 'object') {
            //       id = putFormData[el['matches']['key']]['id']
            //     } else {
            //       id = putFormData[el['matches']['key']]
            //     }
            //     if (el['matches']['value'] === id) {
            //       if (el['value']) {
            //         putFormData[el['value']] = putFormData[el['key']]
            //         delete putFormData[el['key']];
            //       } else {
            //         delete putFormData[el['key']];
            //       }
            //     }
            //   } else {
            //     putFormData[el['value']] = putFormData[el['key']]
            //     delete putFormData[el['key']];
            //   }
            // })
  
            // // If you need to use patch API for update, pass this in meta.
            // if (this.wizardData['meta']['usePatchForEdit']) {
            //   this.service.patchFormDataBaseURL(url, '', putFormData).subscribe(result => {
            //     if (result) {
            //       this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
            //       setTimeout(() => {
            //         this.ngOnDestroy();
            //         this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
            //           window.location.reload();
            //         });
            //       }, 5000);
            //     }
            //   }, (error) => {
            //     this.isFormSubmitted = false;
            //     this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
            //   });
            // } else {
            //   this.service.putFormDataBaseURL(url, '', putFormData).subscribe(result => {
            //     if (result) {
            //       this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
            //       setTimeout(() => {
            //         this.ngOnDestroy();
            //         this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
            //           window.location.reload();
            //         });
            //       }, 5000);
            //     }
            //   }, (error) => {
            //     this.isFormSubmitted = false;
            //     this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
            //   });
            // }
          } else {
            if (this.wizardData['meta']['usePatchForEdit']) {
              this.service.patchFormDataBaseURL(url, '', putFormData).subscribe(result => {
                if (result) {
                  this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
                  setTimeout(() => {
                    this.ngOnDestroy();
                    this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
                      window.location.reload();
                    });
                  }, 5000);
                }
              }, (error) => {
                this.isFormSubmitted = false;
                this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
              });
            } else {
              this.service.putFormDataBaseURL(url, '', putFormData).subscribe(result => {
                if (result) {
                  this.utilService.setToast(`${this.wizardTitle} updated successfully`,'success');
                  setTimeout(() => {
                    this.ngOnDestroy();
                    this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
                      window.location.reload();
                    });
                  }, 5000);
                }
              }, (error) => {
                this.isFormSubmitted = false;
                this.utilService.setToast(`${this.wizardTitle} could not be updated`,'error');
              });
            }
          }
        } else {
          let postFormData = data;
          if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['customPostUrl']) {
            let customPostUrl = this.wizardData['meta']['customPostUrl'];
            await (customPostUrl.reduce(async (memo,postUrlObj) => {
              await memo;
              await this.set(postUrlObj, url, postFormData);
            }, Promise.resolve(0)));
          }
          
          // if (this.wizardData && this.wizardData['meta'] && this.wizardData['meta']['changeParamForSubmit']) {
          //   this.wizardData['meta']['changeParamForSubmit'].forEach(el => {
          //     if (el['matches']) {
          //       let id;
          //       if (typeof postFormData[el['matches']['key']] === 'object') {
          //         id = postFormData[el['matches']['key']]['id']
          //       } else {
          //         id = postFormData[el['matches']['key']]
          //       }
          //       if (el['matches']['value'] === postFormData[el['matches']['key']]) {
          //         if (el['value']) {
          //           postFormData[el['value']] = postFormData[el['key']]
          //           delete postFormData[el['key']];
          //         } else {
          //           delete postFormData[el['key']];
          //         }
          //       }
          //     } else {
          //       postFormData[el['value']] = postFormData[el['key']]
          //       delete postFormData[el['key']];
          //     }
          //   })
          //   this.service.postBaseURL(url, postFormData).subscribe(result => {
          //     if (result) {
          //       this.utilService.setToast(`${this.wizardTitle} created successfully`,'success');
          //       setTimeout(() => {
          //         this.ngOnDestroy();
          //         this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
          //           window.location.reload();
          //         });
          //       }, 5000);
          //     }
          //   }, (error) => {
          //     this.isFormSubmitted = false;
          //     this.utilService.setToast(`${this.wizardTitle} could not be created`,'error');
          //   });
          // } else {
            // this.service.postBaseURL(url, postFormData).subscribe(result => {
            //   if (result) {
            //     this.utilService.setToast(`${this.wizardTitle} created successfully`,'success');
            //     setTimeout(() => {
            //       this.ngOnDestroy();
            //       this.router.navigate([this.wizardRedirectionURL, result.id]).then(() => {
            //         window.location.reload();
            //       });
            //     }, 5000);
            //   }
            // }, (error) => {
            //   this.isFormSubmitted = false;
            //   this.utilService.setToast(`${this.wizardTitle} could not be created`,'error');
            // });
          }
        }
      //}
    }
  
    removeKeyValueFromPatchData(putFormData) {
      if (this.wizardData['meta']['params']) {
        this.wizardData['meta']['params'].forEach(param => {
          delete putFormData[param];
        });
      }
      return putFormData;
    }
  
    @HostListener('contextmenu', ['$event'])
    onRightClick(event) {
      event.preventDefault();
    }
  
    ngOnDestroy() {
      document.documentElement.style.setProperty('--height', this.dataTableHeight);
      sessionStorage.removeItem("wizard");
      sessionStorage.removeItem("wizardProcessed");
      sessionStorage.removeItem("fieldsProcessed");
      this.dataShare.setTabChanged(true);
      this.modalService.hide(12);
    }
}
