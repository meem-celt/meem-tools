import { Component, ViewChild } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../custom-forms/_service/field-control.service';

@Component({
  selector: 'app-upload-modal',
  templateUrl: './upload-modal.component.html',
  styleUrls: ['./upload-modal.component.scss']
})
export class UploadModalComponent  {
  modalRef: BsModalRef;
  view_name: string = '';
  formFields = [];

  overallForm = new FormArray([]);

  // Files Array from Event Emitter
  files = [];
  activeFileIndex = 0;

  @ViewChild('uploadModal', { static: true }) uploadModal;

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService,
    private modalService: BsModalService
  ) { }

  closeModal() {
    this.modalRef.hide();
    this.formFields = [];
    this.files = [];
    this.overallForm.reset();
  }

  submitForm() {
    console.log(this.overallForm.value, 'abc');
  }

  setActiveFileIndex(index) {
    this.activeFileIndex = index;
  }

  handleFileUpload(files) {
    this.files = [...this.files, files];

    let newForm = new FormGroup({});
    newForm = this.fieldCS.toExistingGroup(newForm, this.formFields);
    this.overallForm.push(newForm);
  }


  // Get the formGroupName as a parameter, cross-reference with constants file and get the form group configuration.
  openModal(formGroupName) {
   this.service.getFormGroupConfiguration(formGroupName).subscribe(result => {
     if (Array.isArray(result['results'])) {
      this.view_name = result.results[0]['view_name'];

      // Filter out form fields
      this.formFields = this.fieldCS.toExistignFormFieldObjects(this.formFields, result.results[0]['fields']);
     }
   })
   this.modalRef = this.modalService.show(this.uploadModal, { class: 'modal-dialog-centered modal-md' });
  }

}
