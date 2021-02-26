import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { UploadModalComponent } from '../../upload-modal/upload-modal.component';
import { LEAD_UPLOAD_RO } from '../../upload-modal/uploadConstants';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-upload-button',
  templateUrl: './upload-button.component.html',
  styleUrls: ['./upload-button.component.scss']
})
export class UploadButtonComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  @ViewChild('uploadModal', {static: false}) uploadModal: UploadModalComponent;

  constructor() { }

  ngOnInit(): void {
  }

  openUploadModal() {
    this.uploadModal.openModal(LEAD_UPLOAD_RO);
  }

}
