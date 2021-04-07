import { Component, OnInit, Input, ViewChild, AfterViewInit } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING } from '../../upload-modal/uploadConstants';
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
    this.meta.forEach(col => {
      let obj = {
        name: col.name,
        docs: [],
        type: col.type,
        formGroup: col.uploadFormGroup
      }
      this.documents.push(obj);
    });
    console.log(this.documents, 'abcd');
    this.loaded = true;
  }

  getDocuments(url) {
    this.service.getBaseURL(url + this.urlId).subscribe(result => {
      return [...result.results];
    })
  }

  openUploadModal(form) {
    switch (form) {
      case 'uploadRODocuments':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_RO });
        break;
      default:
        break;
    }
  }

  openFilePreviewModal(index, type) {
    switch (type) {
        case 'uploadRODocuments':
          this.currentDocArray = [...this.documents[index].docs];
          this.currentFormGroup = LEAD_UPLOAD_RO;
          this.dataShare.setFilePreviewModalState({ state: true, index });
          break;
        default:
          break;
    }
  }
}