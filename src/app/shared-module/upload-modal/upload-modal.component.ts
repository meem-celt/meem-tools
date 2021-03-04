import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from '../custom-forms/_service/field-control.service';

@Component({
  selector: 'app-upload-modal',
  templateUrl: './upload-modal.component.html',
  styleUrls: ['./upload-modal.component.scss']
})
export class UploadModalComponent {
  modalRef: BsModalRef;

  view_name: string = '';
  url: string = '';
  formGroupName: string = '';

  formFields = [];
  hide: boolean = false;
  uploadSubscription: any;
  successUpload = 0;

  overallForm = new FormArray([]);

  // Files Array from Event Emitter
  files = [];
  activeFileIndex = 0;

  @ViewChild('uploadModal', { static: true }) uploadModal;

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService,
    private router: Router,
    private snackbarService: SnackbarService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private cdr: ChangeDetectorRef
  ) {
    this.uploadSubscription = this.dataShare.getUploadModal().subscribe(result => {
      if (result['isOpened'] === true) {
        this.formGroupName = result['formGroupName'];
        this.openModal(this.formGroupName);
      } 
    })
  }

  closeModal() {
    if (this.modalRef) {
      this.modalRef.hide();
      this.formFields = [];
      this.files = [];
      this.overallForm.reset();
      this.dataShare.setUploadModal({ 'isOpened': false, 'formGroupName': this.formGroupName });

      if (this.successUpload > 0) {
        window.location.reload();
      } 
    }
  }

  submitForm() {
    let lead = localStorage.getItem('leadId');
    let form;

    this.successUpload = 0;

    // Upload each of the files.
    this.overallForm.value.forEach((doc, index) => {
      if (doc['lineItems']) {
        form = new FormData();
        form.append('lineItems', '[' + doc['lineItems'].map(item => item.id).join(',') + ']');
        form.append('roStartDate', doc['roDateRange'].split(',')[0]);
        form.append('roEndDate', doc['roDateRange'].split(',')[1]);
        form.append('lead', lead);
        form.append('document', this.files[index], doc['roName']);
        form.append('roDate', doc['roDate']);
        form.append('roValue', doc['roValue']);
        form.append('roNumber', doc['roNumber']);
        form.append('documentName', doc['roName']);
        form.append('roBrandName', doc['roBrandName']);
      } else {
        form = new FormData();
        form.append('document', this.files[index], doc['documentName']);
        form.append('documentName', doc['documentName']);
        form.append('lead', lead);
      }
      this.service.uploadDocuments(this.url, form).subscribe(result => {
        if (result) {
          this.successUpload = this.successUpload + 1;
        }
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
      })
    })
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
  }

  handleFileUpload(files) {
    this.files = [...this.files, files];

    this.hide = true;

    setTimeout(() => {
      let newForm: FormGroup = this.fieldCS.toFormGroup([]);
      newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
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

        // Filter out form fields
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result.results[0]['fields']);
      }
    })
    this.modalRef = this.modalService.show(this.uploadModal, { class: 'modal-dialog-centered modal-md', keyboard: false, ignoreBackdropClick: true });
  }

  ngOnDestroy() {
    this.uploadSubscription.unsubscribe();
  }

}
