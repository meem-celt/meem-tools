import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { FieldControlService } from '../custom-forms/_service/field-control.service';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';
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
  isNewRecord: boolean = false;
  parentRecordId: number;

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
  activeFormIndex: number = 0;

  overallForm = new UntypedFormArray([]);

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
  isSidePaneEditMode;
  noRedirection: boolean = false;

  // Supporting Files Array
  supportingFiles = [];

  // Copy for maintaining state of modal.
  copiedFiles = [];
  copiedDocumentIds = [];
  copiedFormValue = [];

  // Tabs for Upload Modal
  tabs = ["Document Details"];
  currentTab = 0;

  @ViewChild('uploadModal', { static: true }) uploadModal;
  // @ViewChild('deleteModal', { static: true }) deleteModal;

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private router: Router,
    private pageConfig: PageComponentActionsService,
    private utilService: UtilsService
  ) {
    this.uploadSubscription = this.dataShare.getUploadModal().subscribe(result => {
      //Emptying the files for new records during upload
      if (result['createMode']) {
        this.editMode = false;
      }
      if (!this.editMode) {
        this.files = [];
        this.supportingFiles = [];
      }

      if (result['isOpened'] === true && !this.closedFromPane) {
        this.insidePane = result['insidePane'] ? true : false;
        this.formGroupName = result['formGroupName'];
        this.parentRecordId = result['recordId'];
        this.isNewRecord = result['recordId'] ? false : true;
        this.isGenericComponent = result['isGenericComponent'];
        this.isChannelsComponent = result['isChannelsComponent'];
        this.isScreenshotComponent = result['isScreenShotComponent'];
        this.isSidePaneEditMode = result['isSidePaneEditMode'];
        this.openModal(this.formGroupName, result);
      } else if (result['isOpened'] === true && this.closedFromPane) {
        // Modal was closed without uploading anything
        this.formGroupName = result['formGroupName'];
        if (result['isSidePaneEditMode']) {
          if (result['docs']) {
            this.createDocsForm(result);
          } else {
            this.editMode = false;
          }
          this.copyOverFields();
          this.openUploadModal();
        } else {
          if (this.overallForm.length === 0) {
            this.openModal(this.formGroupName, result);
          } else {
            this.copyOverFields();
            this.openUploadModal();
          }
        }
      }
    });

    this.resetSubscription = this.dataShare.getUploadModalReset().subscribe(result => {
      if (result) {
        this.closeModalWithoutReload(result);
      }
    })

    this.navigateIdSubscription = this.dataShare.getUploadDocsAfterCreate().subscribe(result => {
      if (result['navigateId'] !== '') {
        if (result['noRedirection']) {
          this.noRedirection = true;
        } else {
          this.noRedirection = false;
        }
        this.routeURL = result['navigationUrl'];
        this.navigateId = result['navigateId'];
        this.submitForm(true);
      }
    })

    //get page id  to pass in url
    this.route.params.subscribe(params => {
      this.pageId = params['id'];
      this.isNewRecord = !isNaN(Number(this.pageId)) ? false : true;
    });
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  closeModalWithoutReload(isReset = false) {
    if (document.getElementsByClassName('modal-upload')?.length) {
      if ((document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).className.includes('modal-backdrop')) {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      } else {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      }
    }
    if (this.modalRef && !this.insidePane) {
      this.activeFileIndex = 0;
      this.initFileIndexOnEdit = 0;
      this.modalService.hide(1);
      this.formFields = [];
      this.files = [];
      this.supportingFiles = [];
      this.documentIds = [];
      this.overallForm = new UntypedFormArray([]);
      this.closedFromPane = false;
      this.dataShare.setUploadModal({ 'isOpened': false, 'formGroupName': this.formGroupName });
    } else if (this.modalRef && this.insidePane) {
      this.modalService.hide(1);
      this.closedFromPane = false;
      // this.files = [...this.copiedFiles];
      this.documentIds = [...this.copiedDocumentIds];
      this.overallForm = new UntypedFormArray([]);

      this.copiedFormValue.forEach(el => {
        let newForm: UntypedFormGroup = this.fieldCS.toFormGroup([]);
        newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
        this.overallForm.push(newForm);
      })

      this.overallForm.patchValue(this.copiedFormValue);

      // Triggered if reset is pressed or pane is closed.
      if (isReset) {
        this.formFields = [];
        this.files = [];
        this.supportingFiles = [];
        this.copiedFiles = [];
        this.copiedFormValue = [];
        this.documentIds = [];
        this.overallForm = new UntypedFormArray([]);
        this.dataShare.setUploadDocsInfo({ type: 'resetUpload' });
        // this.copyOverFields();
      }
    }
    this.currentTab = 0;
    this.editMode = false;
  }

  copyOverFields() {
    this.copiedFiles = [...this.copiedFiles, ...this.files];
    if (this.editMode && !this.isSidePaneEditMode && this.isNewRecord) { //logic for editing files in new record
      this.copiedFiles = [...this.files];
    }
    this.copiedDocumentIds = [...this.documentIds];
    this.copiedFormValue = this.overallForm.value;
    // this.files = []
    // this.formFields = [];
  }

  closeModal() {
    if (this.modalRef) {
      if ((document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).className.includes('modal-backdrop')) {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      } else {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      }
      this.modalService.hide(1);
      this.formFields = [];
      this.files = [];
      this.supportingFiles = [];
      this.documentIds = [];
      this.overallForm = new UntypedFormArray([]);
      this.closedFromPane = false;
      this.uploadOverallFormLength = 0;
      this.dataShare.setUploadModal({ 'isOpened': false, 'formGroupName': this.formGroupName });
      this.dataShare.setDocumentsTab(true);
      this.editMode = false;
    }
    this.navigateId = '';
    this.routeURL = '';
    this.currentTab = 0;
    this.dataShare.closeDialogBox();
    this.dataShare.setLoaderState({ loading: false });
  }

  closeModalForUpload() {
    if (this.modalRef) {
      if ((document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).className.includes('modal-backdrop')) {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      } else {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      }
      this.modalService.hide(1);
      this.closedFromPane = false;
      this.currentUploadIndex = this.currentUploadIndex + 1;
      this.dataShare.setDocumentUploadIndex(this.currentUploadIndex);
      this.dataShare.setLoaderState({ loading: false });
      this.copyOverFields();
    }
  }

  editForm() {
    if (this.checkForErrors()) {
      return;
    }
    this.dataShare.setLoaderState({ loading: true });
    if (this.isNewRecord) {
      this.dataShare.setUploadDocsInfo({ type: 'getDocsInfo', value: this.overallForm.value });
      this.closeModalForUpload();
      this.dataShare.setLoaderState({ loading: false });
      return;
    }
    let form;

    this.successUpload = 0;
    this.overallForm.setErrors({ 'invalid': true });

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
              let routes = this.router.url.split('/');
              this.pageId = routes[routes.length - 1];
              this.isNewRecord = !isNaN(Number(this.pageId)) ? false : true;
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
              form.append('lead', this.parentRecordId);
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
              // Has supporting files.
              if (this.supportingFiles[index] && this.supportingFiles[index].length > 0) {
                let supportingSuccess = 0;
                this.supportingFiles[index].forEach(file => {
                  let form = new FormData();
                  form.append('content_type', '501');
                  form.append('object_id', result['id']);
                  form.append('file', file);
                  this.service.postGenericAttachments(form).subscribe(result => {
                    supportingSuccess = supportingSuccess + 1;
                  })
                })
                if (supportingSuccess === this.supportingFiles[index].length) {
                  this.utilService.setToast("RO Supporting Documents uploaded successfully", "success");
                }
              }
              this.successUpload = this.successUpload + 1;
            }
            this.checkIfAllDocsUploaded(true);
          });
        }
      })
    } else {
      this.dataShare.setLoaderState({ loading: false });
    }
  }

  checkForErrors() {
    this.overallForm.markAllAsTouched();
    return this.overallForm.status == 'INVALID' ? true : false;
  }

  submitForm(uploadAfterCreation?: boolean) {
    if (!uploadAfterCreation && this.checkForErrors()) {
      return;
    }
    this.dataShare.setLoaderState({ loading: true });
    let form;
    this.successUpload = 0;
    const supportingFiles = [...this.supportingFiles];
    this.overallForm.setErrors({ 'invalid': true });
    let routes = this.router.url.split('/');
    this.pageId = routes[routes.length - 1];
    this.isNewRecord = (!isNaN(Number(this.pageId)) || !isNaN(Number(this.parentRecordId))) ? false : true;

    if (this.insidePane) {
      this.isNewRecord = this.isSidePaneEditMode ? false : true;
    }

    let currentId;

    if (this.insidePane && this.navigateId) {
      currentId = this.navigateId;
    } else if (!isNaN(this.parentRecordId)) {
      currentId = this.parentRecordId;
    } else {
      currentId = !isNaN(this.pageId) ? this.pageId : '';
    }

    if (this.isNewRecord) { //Submit logic for new records
      if (uploadAfterCreation) {
        this.files = [...this.copiedFiles];
      } else {
        this.dataShare.setUploadDocsInfo({ type: 'getDocsInfo', value: this.overallForm.value });
        this.closeModalForUpload();
        return;
      }
    }

    // Upload each of the files.
    if (this.overallForm.value.length > 0) {
      this.uploadOverallFormLength = this.overallForm.value.length;
      if (!this.isSidePaneEditMode) {
        this.dataShare.setUploadDocsInfo({ type: 'getDocsInfo', value: this.overallForm.value });
      }
      this.overallForm.value.forEach((doc, index) => {

        if (doc['roNumber']) {
          form = new FormData();
          const values = this.fieldCS.toValues(this.formFields, doc)
          form = this.fieldCS.toFormDataFromJSON(values);
          form.append('document', this.files[index], this.files[index]['name']);
          this.checkForMetaParams(form, doc);
          form.append('lead', currentId);
        } else {
          if (this.isGenericComponent) {
            if (this.isScreenshotComponent) {
              form = new FormData();
              form.append('screenshot', this.files[index], this.files[index]['name']);
              form.append('title', doc['title']);
              form.append('campaign', this.pageId);
            } else if (this.isChannelsComponent) {
              form = new FormData();
              const values = this.fieldCS.toValues(this.formFields, doc)
              form = this.fieldCS.toFormDataFromJSON(values);
              form.append('file', this.files[index], this.files[index]['name']);
            } else {
              form = new FormData();
              form.append('file', this.files[index], this.files[index]['name']);
              form.append('name', doc['name']);
            }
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
              form.append('lead', currentId);
            }
          }
        }
        if (this.isGenericComponent) {
          if (this.isScreenshotComponent) {
            form.append('campaign', this.pageId);
            this.service.uploadDocuments(this.url, form).subscribe(result => {
              if (result) {
                this.successUpload = this.successUpload + 1;
              }
              this.checkIfAllDocsUploaded();
            }, err => {
              if (err && err['error'] && err['error']['screenshot']) {
                this.utilService.setToast(err.error.screenshot[0], 'error');
                this.dataShare.setLoaderState({ loading: false });
              }
            });
          } else if (this.isChannelsComponent) {
            const id = currentId || localStorage.getItem(this.meta['storeKeyInLocalStorage']);
            this.service.uploadChannelsDocuments(this.url, id, form).subscribe(result => {
              if (result) {
                this.successUpload = this.successUpload + 1;
              }
              this.checkIfAllDocsUploaded();
            });
          } else {
            this.service.uploadGenericDocs(this.url, this.pageId, form).subscribe(result => {
              if (result) {
                this.successUpload = this.successUpload + 1;
              }
              this.checkIfAllDocsUploaded();
            });
          }
        } else {
          if ((this.insidePane && this.navigateId) || !this.insidePane || this.isSidePaneEditMode) {
            this.service.uploadDocuments(this.url, form).subscribe(result => {
              if (result) {
                // Has supporting files.
                if (supportingFiles[index] && supportingFiles[index].length > 0) {
                  let supportingSuccess = 0;
                  supportingFiles[index].forEach(file => {
                    let form = new FormData();
                    form.append('content_type', '501');
                    form.append('object_id', result['id']);
                    form.append('file', file);
                    this.service.postGenericAttachments(form).subscribe(result => {
                      supportingSuccess = supportingSuccess + 1;
                    })
                  })
                  if (supportingSuccess === supportingFiles[index].length) {
                    this.utilService.setToast("RO Supporting Documents uploaded successfully", "success");
                  }
                }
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

  checkIfAllDocsUploaded(edit = false) {
    if (this.uploadOverallFormLength && this.successUpload && (this.successUpload === this.uploadOverallFormLength)) {
      this.utilService.setToast(edit ? 'Document metadata has been edited.' : 'Document uploaded successfully.', 'success');
      this.uploadOverallFormLength = 0;
      // if (this.isSidePaneEditMode) {
      this.dataShare.setUploadDocsInfo({ type: 'reloadUpload', value: this.overallForm.value });
      // }
      if (!this.noRedirection) {
        this.closeModal();
      } else {
        this.navigateId = '';
        this.dataShare.closeDialogBox();
        this.dataShare.setLoaderState({ loading: false });
      }
    }
  }

  setActiveFileIndex(index) {
    this.hide = true;
    this.activeFileIndex = index;
    if (this.editMode) {
      this.activeFormIndex = index;
    } else {
      this.activeFormIndex = index + this.copiedFiles.length;
    }
    setTimeout(() => {
      this.hide = false;
    }, 600);
    this.currentTab = 0;
    this.cdr.detectChanges();
  }

  handleFileRemoved(index) {
    let formIndex = index;
    if (this.copiedFormValue.length !== this.overallForm.length) {
      formIndex += this.copiedFormValue.length;
    }
    this.overallForm.removeAt(formIndex);
    this.files.splice(index, 1);
    if (this.insidePane && this.currentUploadIndex > 1) {
      this.currentUploadIndex = this.currentUploadIndex - 1;
      this.dataShare.setDocumentUploadIndex(this.currentUploadIndex);
    }
  }
  handleFileRemovedForSupportingDoc(index) {
    this.supportingFiles[this.activeFileIndex].splice(index, 1);  
  }

  handleFileUpload(files) {
    this.files = [...this.files, files];
    this.formFields.forEach(form => {
      form.value = null;
    })

    this.hide = true;

    setTimeout(() => {
      let newForm: UntypedFormGroup = this.fieldCS.toFormGroup([]);
      newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
      if (newForm && newForm.controls['name']) {
        newForm.controls['name'].setValue(files['name'].split('.')[0]);
      } else if (newForm && newForm.controls['title']) {
        newForm.controls['title'].setValue(files['name'].split('.')[0]);
      }
      this.overallForm.push(newForm);
      this.hide = false;
    }, 500);
    this.cdr.detectChanges();
  }

  handleFileUploadForSupportingDoc(files) {
    if (this.supportingFiles[this.activeFileIndex]) {
      this.supportingFiles[this.activeFileIndex] = [...this.supportingFiles[this.activeFileIndex], files];
    } else {
      this.supportingFiles[this.activeFileIndex] = [];
      this.supportingFiles[this.activeFileIndex] = [...this.supportingFiles[this.activeFileIndex], files];
    }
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
  openModal(formGroupName, resultDocs) {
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
        if (Array.isArray(resultDocs['docs'])) {
          this.createDocsForm(resultDocs);
        }
      }
    });
    this.openUploadModal();
  }

  deleteDoc(useGeneric = false, isSupportingRODoc = false) {
    if (this.isNewRecord) { //Deleting logic for new records
      this.files.splice(this.deleteId, 1);
      this.copiedFormValue.splice(this.deleteId, 1);
      this.copiedFiles.splice(this.deleteId, 1);
      this.dataShare.closeDialogBox();
      this.closeModalWithoutReload();
      this.dataShare.setUploadDocsInfo({ type: 'getDocsInfo', value: this.files });
      return
    }

    if (this.isGenericComponent || useGeneric) {
      if (this.isScreenshotComponent) {
        this.service.deleteScreenshotDoc(this.files[this.deleteId]['id']).subscribe(result => {
          this.showDeleteSuccessToast();
        }, error => {
          if (error) {
            this.showDeleteFailureToast();
          }
        });
      } else {
        if (isSupportingRODoc) {
          this.service.deleteGenericDoc(this.supportingFiles[this.activeFileIndex][this.deleteId]['id']).subscribe(result => {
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
      }
    } else {
      switch (this.formGroupName) {
        case 'uploadROLeadForm':
        case 'uploadROLeadFormInsidePane':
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
        default:
          this.service.deleteLeadRODoc(this.files[this.deleteId]['id']).subscribe(result => {
            this.showDeleteSuccessToast();
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          });
      }
    }
  }

  openDeleteModal(event, custom_view_name = '', useGeneric = false, isSupportingRODoc = false) {
    this.deleteId = event;
    let view_name = '';
    if (custom_view_name) {
      view_name = custom_view_name;
    } else {
      view_name = this.view_name;
    }
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Delete " + view_name.substring(0, view_name.length - 1),
      irreversible: true,
      message: "Are you sure you want to delete this " + view_name.substring(0, view_name.length - 1) + "?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Delete",
          closeable: false,
          class: "btn btn-danger sbh-14 btn-lg",
          onClick: () => {
            this.deleteDoc(useGeneric, isSupportingRODoc);
          }
        }
      ]
    });
  }

  closeDeleteModal() {
    this.modalService.hide(2);
  }

  showDeleteSuccessToast() {
    this.dataShare.setUploadDocsInfo({ type: 'reloadUpload' });
    this.utilService.setToast('Document deleted successfully.', 'success');
    this.closeModal();
  }

  showDeleteFailureToast() {
    this.utilService.setToast('Document could not be deleted.', 'error');
    this.closeModal();
  }

  ngOnDestroy() {
    this.navigateIdSubscription.unsubscribe();
    this.uploadSubscription.unsubscribe();
    this.resetSubscription.unsubscribe();
    this.closedFromPane = false;
    this.dataShare.setUploadDocsInfo({ type: 'resetUpload' });
  }

  createDocsForm(result) {
    this.hide = true;
    this.editMode = true;
    let docs = [...result['docs']]
    this.files = [...result['docs']];
    this.supportingFiles = [[...result['supportingDocs']]];
    if (this.editMode && !this.isSidePaneEditMode && this.isNewRecord) { //logic for editing files in new record
      this.files = [...this.copiedFiles]
    }
    this.overallForm = new UntypedFormArray([]);
    docs.forEach(doc => {
      let newForm: UntypedFormGroup = this.fieldCS.toFormGroup([]);
      newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
      let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, doc);
      formFields = this.fieldCS.toFormFieldObjects(formFields);
      if (doc['roDate']) {
        doc.roDate = String(doc.roDate);
      }
      this.fieldCS.setValueToFormControl(newForm, this.formFields, doc);
      this.documentIds.push(doc['id']);
      this.overallForm.push(newForm);
      this.overallForm.patchValue(this.copiedFormValue);
    })
    this.activeFileIndex = result['currentDoc'];
    this.initFileIndexOnEdit = result['currentDoc'];
    this.hide = false;
  }

  setUploadTabs() {
    this.pageConfig.getPageComponentActions().subscribe(result => {
      if (result.map(el => el.name).includes('roSupportingDocs')) {
        this.tabs.push("RO Supporting Documents");
      }
    })
  }

  openUploadModal() {
    this.modalRef = this.modalService.show(this.uploadModal, { id: 1, class: 'modal-upload modal-dialog-centered modal-md modal-custom-width', keyboard: false, ignoreBackdropClick: true });
    document.getElementsByClassName('modal-upload')[0].parentElement.style.zIndex = '1053';
    if (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.className.includes('modal-backdrop')) {
      (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).style.zIndex = '1052';
    } else {
      (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.zIndex = '1052';
    }
    if (this.formGroupName.includes('uploadROLeadForm')) {
      this.setUploadTabs();
    }
  }
}
