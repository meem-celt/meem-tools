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
  navigateIdSubscription: any;
  successUpload = 0;
  closedFromPane: boolean = false;

  overallForm = new FormArray([]);

  // Files Array from Event Emitter
  files = [];
  documentIds = [];
  activeFileIndex = 0;
  pageId;
  isGenericComponent;
  isScreenshotComponent;

  @ViewChild('uploadModal', { static: true }) uploadModal;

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
        this.isScreenshotComponent = result['isScreenShotComponent'];
        this.openModal(this.formGroupName);
        if (Array.isArray(result['docs'])) {
          this.hide = true;
          this.editMode = true;
          setTimeout(() => {
            let docs = [...result['docs']]
            docs.forEach(doc => {
              let newForm: FormGroup = this.fieldCS.toFormGroup([]);
              newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
              let formFields = this.fieldCS.populateValuesToFormFields(this.formFields, doc);
              formFields = this.fieldCS.toFormFieldObjects(formFields);
              this.fieldCS.setValueToFormControl(newForm, this.formFields, doc);
              this.files.push(doc['document']);
              this.documentIds.push(doc['id']);
              this.overallForm.push(newForm);
            })
            this.activeFileIndex = result['currentDoc'];
            this.hide = false;
          }, 2000);
        }
      } else if (result['isOpened'] === true && this.closedFromPane) {
        // Modal was closed without uploading anything
        if (this.overallForm.length === 0) {
          this.openModal(this.formGroupName);
        } else {
          this.modalRef = this.modalService.show(this.uploadModal, { class: 'modal-dialog-centered modal-md modal-custom-width', keyboard: false, ignoreBackdropClick: true });
        }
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

  closeModalWithoutReload() {
    if (this.modalRef) {
      this.modalRef.hide();
      this.formFields = [];
      this.files = [];
      this.documentIds = [];
      this.overallForm = new FormArray([]);
      this.closedFromPane = false;
      this.dataShare.setUploadModal({ 'isOpened': false, 'formGroupName': this.formGroupName });
      this.editMode = false;
    }
  }

  closeModal() {
    if (this.modalRef) {
      this.modalRef.hide();
      this.formFields = [];
      this.files = [];
      this.documentIds = [];
      this.overallForm = new FormArray([]);
      this.closedFromPane = false;
      this.dataShare.setUploadModal({ 'isOpened': false, 'formGroupName': this.formGroupName });

      if (this.insidePane === false) {
        if (this.successUpload > 0) {
          window.location.reload();
        } else if (this.editMode) {
          window.location.reload();
        }
      }
      this.editMode = false;
    }

    this.dataShare.toggleAddState({ 'isOpened': false, 'navigationUrl': this.routeURL, 'navigateId': this.navigateId });
  }

  closeModalForUpload() {
    if (this.modalRef) {
      this.modalRef.hide();
      this.closedFromPane = true;
    }
  }

  editItem() {
    let lead = localStorage.getItem('leadId');
    let form;
    
    this.overallForm.setErrors({'invalid': true});

    let doc = this.overallForm.value[this.activeFileIndex];
    if (doc['roNumber']) {
      form = new FormData();
      if (doc['lineItems']) {
        form.append('lineItems', '[' + doc['lineItems'].map(item => item.id).join(',') + ']');
      } else {
        form.append('lineItems', '[]');
      }
      form.append('roStartDate', doc['roDateRange'].split(',')[0]);
      form.append('roEndDate', doc['roDateRange'].split(',')[1]);
      form.append('lead', lead);
      form.append('roDate', format(new Date(doc['roDate']), 'yyyy-MM-dd'));
      form.append('roValue', doc['roValue']);
      form.append('roNumber', doc['roNumber']);
      form.append('name', doc['name']);
      form.append('roBrandName', doc['roBrandName'] ? doc['roBrandName'] : '');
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
        this.service.updateDocuments(this.url, this.documentIds[this.activeFileIndex], form).subscribe(result => {
          if (result) {
            this.setToast('Document metadata has been edited.');
          }
        }, error => {
          this.setToast('Document metadata could not be edited.');
        });
      } else {
        if (this.documentIds[this.activeFileIndex]) {
          this.service.updateGenericDocs(this.documentIds[this.activeFileIndex], form).subscribe(result => {
            if (result) {
              this.setToast('Document metadata has been edited.');
            }
          }, error => {
            this.setToast('Document metadata could not be edited.');
          });
        }
      }
    } else {
      this.service.updateLeadDocuments(this.url, this.documentIds[this.activeFileIndex], form).subscribe(result => {
        if (result) {
          this.setToast('Document metadata has been edited.');
        }
      }, error => {
        this.setToast('Document metadata could not be edited.');
      });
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
    this.overallForm.setErrors({'invalid': true});

    if (this.insidePane) {
      lead = this.navigateId;
    } else {
      lead = localStorage.getItem('leadId');
    }

    // Upload each of the files.
    if (this.overallForm.value.length > 0) {
      this.overallForm.value.forEach((doc, index) => {
        if (doc['roNumber']) {
          form = new FormData();
          if (doc['lineItems']) {
            form.append('lineItems', '[' + doc['lineItems'].map(item => item.id).join(',') + ']');
          } else {
            form.append('lineItems', '[]');
          }
          form.append('roStartDate', doc['roDateRange'].split(',')[0]);
          form.append('roEndDate', doc['roDateRange'].split(',')[1]);
          form.append('lead', lead);
          form.append('document', this.files[index], this.files[index]['name']);
          form.append('roDate', format(new Date(doc['roDate']), 'yyyy-MM-dd'));
          form.append('roValue', doc['roValue']);
          form.append('roNumber', doc['roNumber']);
          form.append('name', doc['name']);
          form.append('roBrandName', doc['roBrandName'] ? doc['roBrandName'] : '');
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
            });
          } else {
            if (!this.pageId) {
              let routes = this.router.url.split('/');
              this.pageId = routes[routes.length - 1];
            }
            this.service.uploadGenericDocs(this.url, this.pageId, form).subscribe(result => {
              if (result) {
                this.successUpload = this.successUpload + 1;
              }
              this.checkIfAllDocsUploaded();
            });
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

  checkIfAllDocsUploaded() {
    if (this.successUpload === this.overallForm.value.length) {
      this.snackbarService.add({
        msg: 'Documents have been uploaded.',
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
    this.cdr.detectChanges();
  }


  // Get the formGroupName as a parameter, cross-reference with constants file and get the form group configuration.
  openModal(formGroupName) {
    this.service.getFormGroupConfiguration(formGroupName).subscribe(result => {
      if (Array.isArray(result['results'])) {
        this.view_name = result.results[0]['view_name'];
        this.url = result.results[0]['url'];
        this.meta = result.results[0]['meta'];

        // Filter out form fields
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result.results[0]['fields']);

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
    this.modalRef = this.modalService.show(this.uploadModal, { class: 'modal-dialog-centered modal-md mw-720', keyboard: false, ignoreBackdropClick: true });
  }

  ngOnDestroy() {
    this.navigateIdSubscription.unsubscribe();
    this.uploadSubscription.unsubscribe();
  }

}