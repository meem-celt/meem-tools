import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { UploadModalComponent } from '../../upload-modal/upload-modal.component';
import { FilePreviewComponent } from '../../file-preview/file-preview.component';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_RO } from '../../upload-modal/uploadConstants';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-datatable-documents',
  templateUrl: './datatable-documents.component.html',
  styleUrls: ['./datatable-documents.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class DatatableDocumentsComponent implements OnInit {
  public loaded: boolean = false;
  public urlId: string;

  // Document Arrays
  public roDocuments = [];

  @Input() public roDocUrl = '';

  @ViewChild('uploadModal', {static: false}) uploadModal: UploadModalComponent;
  @ViewChild('filePreviewModal', {static: false}) filePreviewModal: FilePreviewComponent;

  public uploadFormGroup: string = '';

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService) { }

  ngAfterViewInit() {
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
        this.getDocuments();
      }
    });  
  }

  ngOnInit(): void {
    this.loaded = true;
  }

  ngOnChanges(changes) {
    if (changes.roDocUrl && changes.roDocUrl.currentValue !== '') {
      this.roDocUrl = changes.roDocUrl.currentValue;
      this.getDocuments();
    }
  }

  getDocuments() {
    this.service.getDocumentsArray(this.roDocUrl, this.urlId).subscribe(result => {
      this.roDocuments = result.results;
    })
  }

  openUploadModal() {
    this.dataShare.setUploadModal({'isOpened': true, 'formGroupName': LEAD_UPLOAD_RO});
  }

  openFilePreviewModal() {
    this.filePreviewModal.openModal();
  }

}
