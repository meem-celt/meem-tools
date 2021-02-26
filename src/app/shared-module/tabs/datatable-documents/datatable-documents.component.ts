import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING } from '../../upload-modal/uploadConstants';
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
  public dealGridDocuments = [];
  public supportingDocuments = [];

  @Input() public roDocUrl = '';
  @Input() public dealGridUrl = '';
  @Input() public supportingDocsUrl = '';

  public uploadSubscription;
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
    this.service.getDocumentsArraySupporting(this.dealGridUrl, this.urlId).subscribe(result => {
      this.dealGridDocuments = result.results;
    })
    this.service.getDocumentsArraySupporting(this.supportingDocsUrl, this.urlId).subscribe(result => {
      this.supportingDocuments = result.results;
    })
  }

  openUploadModal(form) {
    switch (form) {
      case 'uploadRODocuments':
        this.dataShare.setUploadModal({'isOpened': true, 'formGroupName': LEAD_UPLOAD_RO});
        break;
      case 'uploadDealGrid':
        this.dataShare.setUploadModal({'isOpened': true, 'formGroupName': LEAD_UPLOAD_DEAL_GRID});
        break;
      case 'uploadSupportingDocs':
        this.dataShare.setUploadModal({'isOpened': true, 'formGroupName': LEAD_UPLOAD_SUPPORTING});
        break;
      default:
        break;
    }
  }

  openFilePreviewModal() {
    this.dataShare.setFilePreviewModalState(true);
  }

  ngOnDestroy() {
    this.uploadSubscription.unsubscribe();
  }

}
