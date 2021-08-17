import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from '../custom-forms/_service/field-control.service';
import { format } from 'date-fns';
import { ActivatedRoute, Router } from '@angular/router';
@Component({
  selector: 'app-upload-modal',
  templateUrl: './upload-modal.component.html',
  styleUrls: ['./upload-modal.component.scss']
})
export class UploadModalComponent {
  modalRef: BsModalRef;

  view_name: string = '';
  url: string = '';
  meta: any;
  formGroupName: string = '';

  formFields = [];
  editMode: boolean = false;
  insidePane: boolean = false;
  routeURL: string = '';
  hide: boolean = false;
  navigateId: string = '';
  uploadSubscription: any;
  resetSubscription: any;
  navigateIdSubscription: any;
  successUpload = 0;
  closedFromPane: boolean = false;
  deleteId = null;
  uploadOverallFormLength: number;

  overallForm = new FormArray([]);

  // Files Array from Event Emitter
  files = [];
  documentIds = [];
  activeFileIndex = 0;
  currentUploadIndex = 0;
  initFileIndexOnEdit = 0;
  pageId;
  isGenericComponent;
  isScreenshotComponent;
  isChannelsComponent;

  // Copy for maintaining state of modal.
  copiedFiles = [];
  copiedDocumentIds = [];
  copiedFormValue = [];

  fileLoaded: boolean = true;

  @ViewChild('uploadModal', { static: true }) uploadModal;
  // @ViewChild('deleteModal', { static: true }) deleteModal;

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService,
    private snackbarService: SnackbarService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.uploadSubscription = this.dataShare.getUploadModal().subscribe(result => {
      if (result['isOpened'] === true && !this.closedFromPane) {
        if (result['insidePane'] === true) {
          this.insidePane = true;
        }
        this.formGroupName = result['formGroupName'];
        this.isGenericComponent = result['isGenericComponent'];
        this.isChannelsComponent = result['isChannelsComponent'];
        this.isScreenshotComponent = result['isScreenShotComponent'];
        this.openModal(this.formGroupName);
        if (Array.isArray(result['docs'])) {
          this.hide = true;
          this.editMode = true;
          setTimeout(() => {
            let docs = [...result['docs']]
            this.files = [...result['docs']];
            docs.forEach(doc => {
              let newForm: FormGroup = this.fieldCS.toFormGroup([]);
              newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
              let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, doc);
              formFields = this.fieldCS.toFormFieldObjects(formFields);
              this.fieldCS.setValueToFormControl(newForm, this.formFields, doc);
              this.documentIds.push(doc['id']);
              this.overallForm.push(newForm);
              //this.fileLoaded = true;
            })
            this.activeFileIndex = result['currentDoc'];
            this.initFileIndexOnEdit = result['currentDoc'];
            this.hide = false;
            //this.fileLoaded = true;
          }, 2000);
        }
      } else if (result['isOpened'] === true && this.closedFromPane) {
        // Modal was closed without uploading anything
        //this.fileLoaded = true;
        this.formGroupName = result['formGroupName'];
        if (this.overallForm.length === 0) {
          this.openModal(this.formGroupName);
        } else {
          this.copyOverFields();
          this.modalRef = this.modalService.show(this.uploadModal, { id: 1, class: 'modal-dialog-centered modal-md modal-custom-width', keyboard: false, ignoreBackdropClick: true });
        }
      }
    })

    this.resetSubscription = this.dataShare.getUploadModalReset().subscribe(result => {
      if (result) {
        this.closeModalWithoutReload(result);
      }
    })

    this.navigateIdSubscription = this.dataShare.getUploadDocsAfterCreate().subscribe(result => {
      if (result['navigateId'] !== '') {
        this.routeURL = result['navigationUrl'];
        this.navigateId = result['navigateId'];
        this.submitForm();
      }
    })

    //get page id  to pass in url
    this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });
  }

  closeModalWithoutReload(isReset = false) {
    if (this.modalRef && !this.insidePane) {
      this.activeFileIndex = 0;
      this.initFileIndexOnEdit = 0;
      this.modalService.hide(1);
      this.formFields = [];
      this.files = [];
      this.documentIds = [];
      this.overallForm = new FormArray([]);
      this.closedFromPane = false;
      this.dataShare.setUploadModal({ 'isOpened': false, 'formGroupName': this.formGroupName });
      this.editMode = false;
    } else if (this.modalRef && this.insidePane) {
      this.modalService.hide(1);
      this.closedFromPane = true;

      this.files = [...this.copiedFiles];
      this.documentIds = [...this.copiedDocumentIds];
      this.overallForm = new FormArray([]);

      this.copiedFormValue.forEach(el => {
        let newForm: FormGroup = this.fieldCS.toFormGroup([]);
        newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
        this.overallForm.push(newForm);
      })

      this.overallForm.patchValue(this.copiedFormValue);

      // Triggered if reset is pressed or pane is closed.
      if (isReset) {
        this.formFields = [];
        this.files = [];
        this.documentIds = [];
        this.overallForm = new FormArray([]);
        this.copyOverFields();
      }
    }
  }

  copyOverFields() {
    this.copiedFiles = [...this.files];
    this.copiedDocumentIds = [...this.documentIds];
    this.copiedFormValue = this.overallForm.value;
    // this.formFields = [];
  }

  closeModal() {
    if (this.modalRef) {
      this.modalService.hide(1);
      this.formFields = [];
      this.files = [];
      this.documentIds = [];
      this.overallForm = new FormArray([]);
      this.closedFromPane = false;
      this.uploadOverallFormLength = 0;
      this.dataShare.setUploadModal({ 'isOpened': false, 'formGroupName': this.formGroupName });

      if (this.insidePane === false) {
        this.dataShare.setDocumentsTab(true);
      }
      this.editMode = false;
    }
    this.dataShare.toggleAddState({ 'isOpened': false, 'navigationUrl': this.routeURL, 'navigateId': this.navigateId });
    this.navigateId = '';
  }

  closeModalForUpload() {
    if (this.modalRef) {
      this.modalService.hide(1);
      this.closedFromPane = true;
      this.currentUploadIndex = this.currentUploadIndex + 1;
      this.copyOverFields();
    }
  }

  editForm() {
    let lead = localStorage.getItem('leadId');
    let form;

    this.successUpload = 0;
    this.overallForm.setErrors({ 'invalid': true });
    this.checkForValidation();

    if (this.overallForm.invalid || this.files.length === 0) {
      if (this.overallForm.value.length > 0) {
        this.uploadOverallFormLength = this.overallForm.value.length;
        this.overallForm.value.forEach((doc, index) => {
          if (doc['roNumber']) {
            form = new FormData();
            const values = this.fieldCS.toValues(this.formFields, doc);
            form = this.fieldCS.toFormDataFromJSON(values);
            this.checkForMetaParams(form, doc);
          } else {
            if (this.isGenericComponent) {
              if (this.isScreenshotComponent) {
                form = new FormData();
                if (!this.pageId) {
                  let routes = this.router.url.split('/');
                  this.pageId = routes[routes.length - 1];
                }
                form.append('title', doc['title']);
                form.append('campaign', this.pageId);
              } else if (this.isChannelsComponent) {
                form = new FormData();
                const values = this.fieldCS.toValues(this.formFields, doc);
                form = this.fieldCS.toFormDataFromJSON(values);
              } else {
                form = new FormData();
                form.append('name', doc['name']);
              }
            } else {
              if (this.meta) {
                form = new FormData();
                form.append('name', doc['name']);
                form.append(this.meta['entityParameter'], localStorage.getItem(this.meta['entityParameterLocalStorageKey']));
              } else {
                form = new FormData();
                form.append('name', doc['name']);
                form.append('lead', lead);
              }
            }
          }
          if (this.isGenericComponent) {
            if (this.isScreenshotComponent) {
              this.service.updateDocuments(this.url, this.documentIds[index], form).subscribe(result => {
                if (result) {
                  this.successUpload = this.successUpload + 1;
                }
                this.checkIfAllDocsUploaded(true);
              });
            } else {
              if (this.documentIds[this.activeFileIndex]) {
                this.service.updateGenericDocs(this.documentIds[index], form).subscribe(result => {
                  if (result) {
                    this.successUpload = this.successUpload + 1;
                  }
                  this.checkIfAllDocsUploaded(true);
                });
              }
            }
          } else {
            this.service.updateLeadDocuments(this.url, this.documentIds[index], form).subscribe(result => {
              if (result) {
                this.successUpload = this.successUpload + 1;
              }
              this.checkIfAllDocsUploaded(true);
            });
          }
        })
      }
    }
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
    this.closeModal();
  }

  submitForm() {
    let lead;
    let form;
    this.successUpload = 0;
    this.overallForm.setErrors({ 'invalid': true });
    this.checkForValidation();
    if (this.insidePane) {
      lead = this.navigateId;
    } else {
      lead = localStorage.getItem('leadId');
    }

    // Upload each of the files.
    if (this.overallForm.invalid || this.files.length === 0) {
      if (this.overallForm.value.length > 0) {
        this.uploadOverallFormLength = this.overallForm.value.length;
        this.overallForm.value.forEach((doc, index) => {
          if (doc['roNumber']) {
            form = new FormData();
            const values = this.fieldCS.toValues(this.formFields, doc)
            form = this.fieldCS.toFormDataFromJSON(values);
            form.append('document', this.files[index], this.files[index]['name']);
            this.checkForMetaParams(form, doc);
            form.append('lead', lead);
          } else {
            if (this.isGenericComponent) {
              if (this.isScreenshotComponent) {
                form = new FormData();
                form.append('screenshot', this.files[index], this.files[index]['name']);
                form.append('title', doc['title']);
                form.append('campaign', this.pageId);
              } else {
                form = new FormData();
                form.append('file', this.files[index], this.files[index]['name']);
                form.append('name', doc['name']);
              }
            } else if (this.isChannelsComponent) {
              form = new FormData();
              const values = this.fieldCS.toValues(this.formFields, doc)
              form = this.fieldCS.toFormDataFromJSON(values);
              form.append('file', this.files[index], this.files[index]['name']);
            } else {
              if (this.meta) {
                form = new FormData();
                form.append('document', this.files[index], this.files[index]['name']);
                form.append('name', doc['name']);
                form.append(this.meta['entityParameter'], localStorage.getItem(this.meta['entityParameterLocalStorageKey']));
              } else {
                form = new FormData();
                form.append('document', this.files[index], this.files[index]['name']);
                form.append('name', doc['name']);
                form.append('lead', lead);
              }
            }
          }
          if (this.isGenericComponent) {
            if (this.isScreenshotComponent) {
              if (!this.pageId) {
                let routes = this.router.url.split('/');
                this.pageId = routes[routes.length - 1];
              }
              form.append('campaign', this.pageId);
              this.service.uploadDocuments(this.url, form).subscribe(result => {
                if (result) {
                  this.successUpload = this.successUpload + 1;
                }
                this.checkIfAllDocsUploaded();
              }, err => {
                if (err && err['error'] && err['error']['screenshot']) {
                  this.snackbarService.add({
                    msg: err.error.screenshot[0],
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
              });
            } else {
              let routes = this.router.url.split('/');
              this.pageId = routes[routes.length - 1];
              this.service.uploadGenericDocs(this.url, this.pageId, form).subscribe(result => {
                if (result) {
                  this.successUpload = this.successUpload + 1;
                }
                this.checkIfAllDocsUploaded();
              });
            }
          } else if (this.isChannelsComponent) {
            if ((this.insidePane && this.navigateId) || !this.insidePane) {
              if (!this.pageId) {
                let routes = this.router.url.split('/');
                this.pageId = routes[routes.length - 1];
              }
              this.service.uploadChannelsDocuments(this.url, this.insidePane ? localStorage.getItem(this.meta['storeKeyInLocalStorage']) : this.pageId, form).subscribe(result => {
                if (result) {
                  this.successUpload = this.successUpload + 1;
                }
                this.checkIfAllDocsUploaded();
              });
            } else {
              this.closeModalForUpload();
            }
          } else {
            if ((this.insidePane && this.navigateId) || !this.insidePane) {
              this.service.uploadDocuments(this.url, form).subscribe(result => {
                if (result) {
                  this.successUpload = this.successUpload + 1;
                }
                this.checkIfAllDocsUploaded();
              });
            } else {
              this.closeModalForUpload();
            }
          }
        });
      } else {
        this.closeModal();
      }
    }
  }

  checkIfAllDocsUploaded(edit = false) {
    if (this.uploadOverallFormLength && this.successUpload && (this.successUpload === this.uploadOverallFormLength)) {
      this.snackbarService.add({
        msg: edit ? 'Document metadata has been edited.' : 'Document successfully uploaded.',
        action: [
          {
            text: "Close",
            onClick: () => {
              this.snackbarService.clear();
            }
          }],
        timeout: 2000
      });
      this.uploadOverallFormLength = 0;
      this.closeModal();
    }
  }

  setActiveFileIndex(index) {
    this.hide = true;
    this.activeFileIndex = index;
    setTimeout(() => {
      this.hide = false;
    }, 600);
  }

  handleFileRemoved(index) {
    this.overallForm.removeAt(index);
    this.files.splice(index, 1);
    if (this.insidePane) {
      this.currentUploadIndex = this.currentUploadIndex - 1;
    }
  }

  handleFileUpload(files) {
    this.files = [...this.files, files];

    this.hide = true;

    setTimeout(() => {
      let newForm: FormGroup = this.fieldCS.toFormGroup([]);
      newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
      if (newForm && newForm.controls['name']) {
        newForm.controls['name'].setValue(files['name'].split('.')[0]);
      } else if (newForm && newForm.controls['title']) {
        newForm.controls['title'].setValue(files['name'].split('.')[0]);
      }
      this.overallForm.push(newForm);
      this.hide = false;
    }, 500);
    this.fileLoaded = true;
    this.cdr.detectChanges();
  }

  checkForMetaParams(form, doc) {
    if (this.meta) {
      if (this.meta['isExtraParams']) {
        if (this.meta['params']) {
          this.meta['params'].forEach(param => {
            if (param && param['checkFromDoc'] && param['key']) {
              form.delete(param['key']);
              if (doc[param['key']]) {
                form.append(param['key'], '[' + doc[param['key']].map(item => item.id).join(',') + ']');
              } else {
                form.append(param['key'], '[]');
              }
            }
            if (param && param['checkFromUrlParam'] && param['allowedURLs'].some(el => this.router.url.includes(el))) {
              let routes = this.router.url.split('/');
              this.pageId = routes[routes.length - 1];
              if (this.pageId && !isNaN(this.pageId)) {
                form.append(param['key'], this.pageId);
              }
            }
          });
        }
      }
    }
  }


  // Get the formGroupName as a parameter, cross-reference with constants file and get the form group configuration.
  openModal(formGroupName) {
    this.service.getFormGroupConfiguration(formGroupName).subscribe(result => {
      if (Array.isArray(result['results'])) {
        this.view_name = result.results[0]['view_name'];
        this.url = result.results[0]['url'];
        this.meta = result.results[0]['meta'];

        // Filter out form fields
        if (this.formFields.length == 0) {
          this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result.results[0]['fields']);
        }

        //Remove fields from meta, while uploading document
        if (!this.editMode && result && result['results'] && result['results'][0] && result['results'][0].meta && result['results'][0].meta['isHiddenFields']) {
          if (result['results'][0].meta['hiddenFields']) {
            result['results'][0].meta['hiddenFields'].forEach(key => {
              this.formFields = this.formFields.filter(el => el.key !== key)
            });
          }
        }
      }
    });
    this.modalRef = this.modalService.show(this.uploadModal, { id: 1, class: 'modal-dialog-centered modal-md modal-custom-width', keyboard: false, ignoreBackdropClick: true });
  }

  deleteDoc() {
    if (this.isGenericComponent) {
      if (this.isScreenshotComponent) {
        this.service.deleteScreenshotDoc(this.files[this.deleteId]['id']).subscribe(result => {
          this.showDeleteSuccessToast();
        }, error => {
          if (error) {
            this.showDeleteFailureToast();
          }
        });
      } else {
        this.service.deleteGenericDoc(this.files[this.deleteId]['id']).subscribe(result => {
          this.showDeleteSuccessToast();
        }, error => {
          if (error) {
            this.showDeleteFailureToast();
          }
        });
      }
    } else {
      switch (this.formGroupName) {
        case 'uploadROLeadForm':
          this.service.deleteLeadRODoc(this.files[this.deleteId]['id']).subscribe(result => {
            this.showDeleteSuccessToast();
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          })
          break;
        case 'uploadDealGridLeadForm':
          this.service.deleteLeadDealGridDoc(this.files[this.deleteId]['id']).subscribe(result => {
            this.showDeleteSuccessToast();
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          })
          break;
        case 'uploadSupportingDocsLeadForm':
          this.service.deleteLeadSupportingDoc(this.files[this.deleteId]['id']).subscribe(result => {
            this.showDeleteSuccessToast();
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          });
          break;
        case 'uploadTicketDocs':
          this.service.deleteTicketDoc(this.files[this.deleteId]['id']).subscribe(result => {
            this.showDeleteSuccessToast();
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          });
          break;
      }
    }
  }

  openDeleteModal(event) {
    this.deleteId = event;
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Delete " + this.view_name.substring(0, this.view_name.length - 1),
      irreversible: true,
      message: "Are you sure you want to delete this " + this.view_name.substring(0, this.view_name.length - 1) + "?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Delete",
          class: "btn btn-danger sbh-14 btn-lg",
          onClick: () => {
            this.deleteDoc();
          }
        }
      ]
    });
  }

  closeDeleteModal() {
    this.modalService.hide(2);
  }

  showDeleteSuccessToast() {
    this.snackbarService.add({
      msg: 'Document deleted successfully.',
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();
          }
        }],
      timeout: 2000
    });
    this.closeModal();
  }

  showDeleteFailureToast() {
    this.snackbarService.add({
      msg: 'Document could not be deleted.',
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();
          }
        }],
      timeout: 2000
    });
    this.closeModal();
  }

  checkForValidation() {
    let isValid = true;
    let fieldsWithError = [];
    if (this.files.length < 1) {
      this.fileLoaded = false;
    }
    else {
      this.fileLoaded = true;
    }
    if (this.formFields.length > 0) {
      this.formFields.some((res => {
        if (res.required) {
          if (Array.isArray(this.overallForm.getRawValue()[res.key])) {
            if (this.overallForm.getRawValue()[res.key].length <= 0) {
              isValid = false;
              let form: any = this.overallForm.controls[0];
              form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
              fieldsWithError.push(res);
            }
          } else {
            if (this.overallForm.getRawValue()[res.key]) {
              if (this.overallForm.controls[0][res.key].errors && Object.keys(this.overallForm.controls[res.key].errors).length > 0) {
                isValid = false;
                let form: any = this.overallForm.controls[0];
                form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
                fieldsWithError.push(res);
              }
            } else {
              isValid = false;
              let form: any = this.overallForm.controls[0];
              form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
              fieldsWithError.push(res);
            }
          }
        } else {
          if (this.overallForm.controls[res.key].errors && Object.keys(this.overallForm.controls[res.key].errors).length > 0) {
            isValid = false;
            let form: any = this.overallForm.controls[0];
            form.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
            fieldsWithError.push(res);
          }
        }
      }));
    }
    this.scroll(fieldsWithError);
    return isValid;
  }
  // Scroll to the First Field with Error
  scroll(fieldsWithError) {
    if (fieldsWithError.length > 0) {
      const firstFieldWithError = [...fieldsWithError].shift();
      let el = document.getElementById(firstFieldWithError.key + 'label');
      if (el) {
        el.scrollIntoView({ block: 'end', behavior: 'smooth' });
      }
    }
  }

  ngOnDestroy() {
    this.navigateIdSubscription.unsubscribe();
    this.uploadSubscription.unsubscribe();
    this.resetSubscription.unsubscribe();
  }

}