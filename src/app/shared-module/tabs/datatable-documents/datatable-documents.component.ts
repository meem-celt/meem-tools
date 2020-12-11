import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { UploadModalComponent } from '../../upload-modal/upload-modal.component';
import { FilePreviewComponent } from '../../file-preview/file-preview.component';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_RO } from '../../upload-modal/uploadConstants';

@Component({
  selector: 'app-datatable-documents',
  templateUrl: './datatable-documents.component.html',
  styleUrls: ['./datatable-documents.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class DatatableDocumentsComponent implements OnInit {
  public loaded: boolean = false;

  @ViewChild('uploadModal', {static: false}) uploadModal: UploadModalComponent;
  @ViewChild('filePreviewModal', {static: false}) filePreviewModal: FilePreviewComponent;

  public uploadFormGroup: string = '';
  @Output() public hideSummaryPane = new EventEmitter<Boolean>();


  constructor() { }

  ngOnInit(): void {
    this.loaded = true;
    this.hideSummaryPane.emit(true);
  }

  openUploadModal() {
    this.uploadModal.openModal(LEAD_UPLOAD_RO);
  }

  openFilePreviewModal() {
    this.filePreviewModal.openModal();
  }

}
