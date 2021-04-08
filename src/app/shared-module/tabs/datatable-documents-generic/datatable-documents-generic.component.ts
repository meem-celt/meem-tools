import { Component, OnInit, Input, ViewChild, AfterViewInit } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING, TICKETS_UPLOAD } from '../../upload-modal/uploadConstants';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-datatable-documents-generic',
  templateUrl: './datatable-documents-generic.component.html',
  styleUrls: ['./datatable-documents-generic.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class DatatableDocumentsGenericComponent implements AfterViewInit {
  public loaded: boolean = false;
  public urlId: string;

  // Document Arrays
  public documents = [];

  // For File Preview
  public currentDocArray = [];
  public currentFormGroup = '';

  @Input() public meta;
  public uploadFormGroup: string = '';

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService) { }

  ngAfterViewInit() {
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
        this.formatMeta();
      }
    });
  }

  formatMeta() {
    this.meta = this.meta.sort((a,b) => a.id - b.id);
    for (let i = 0; i < this.meta.length; i++) {
      let obj = {
        name: this.meta[i].name,
        docs: [],
        type: this.meta[i].type,
        formGroup: this.meta[i].uploadFormGroup
      }
      this.getDocuments(this.meta[i].url, obj);
    }
    console.log(this.documents, 'ab');
    this.loaded = true;
  }

  getDocuments(url, obj) {
    this.service.getBaseURL(url + this.urlId).subscribe(result => {
      obj.docs = [...result['results']];
      this.documents.push(obj);
      console.log(this.documents, 'ab');
    });
  }

  openUploadModal(form) {
    switch (form) {
      case 'uploadTicketDocs':
        localStorage.setItem('ticketId', this.urlId);
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': TICKETS_UPLOAD });
        break;
      default:
        break;
    }
  }

  openFilePreviewModal(index, type) {
    switch (type) {
        case 'uploadTicketDocs':
          this.currentDocArray = [...this.documents[index].docs];
          this.currentFormGroup = TICKETS_UPLOAD;
          this.dataShare.setFilePreviewModalState({ state: true, index });
          break;
        default:
          break;
    }
  }
}