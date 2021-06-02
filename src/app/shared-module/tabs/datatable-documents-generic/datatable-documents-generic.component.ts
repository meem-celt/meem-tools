import { Component, OnInit, Input, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING, GENERIC_DOC_UPLOAD } from '../../upload-modal/uploadConstants';
import { TICKETS_UPLOAD } from '../../upload-modal/uploadConstants';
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

  public reloadSubscription;

  // Document Arrays
  public documents = [];

  // For File Preview
  public currentDocArray = [];
  public currentFormGroup = '';

  @Input() public meta;
  public uploadFormGroup: string = '';
  isGenericComponent = false;
  isScreenShotComponent = false;
  docTitle;

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService, private cdr: ChangeDetectorRef) {
    this.reloadSubscription = this.dataShare.getDocumentsTab().subscribe(result => {
      if (result) {
        this.documents = [];
        if (this.meta) {
          this.formatMeta();
        }
      }
    })
   }

  ngAfterViewInit() {
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
        this.formatMeta();
      }
    });
    this.cdr.detectChanges();
  }

  formatMeta() {
    this.meta = this.meta.sort((a,b) => a.id - b.id);
    for (let i = 0; i < this.meta.length; i++) {
      let obj = {
        name: this.meta[i].name,
        docs: [],
        type: this.meta[i].type,
        formGroup: this.meta[i].uploadFormGroup,
        isGenericComponent : this.meta[i].isGenericComponent ? true : false,
        isScreenShotComponent: this.meta[i].isScreenShotComponent ? true : false 
      }
      if (this.meta[i].docTitle) {
        this.docTitle = this.meta[i].docTitle;
      }
      this.getDocuments(this.meta[i].getURL, obj);
    }
    this.loaded = true;
  }
  
  getDocuments(url, obj) {
    if (obj.isGenericComponent) {
      if (obj.isScreenShotComponent) {
        return this.service.getBaseURL(url + this.urlId).subscribe(result => {
          obj.docs = [...result['results']];
          this.documents.push(obj);
        });
      } else {
        this.service.getAllGenericDocs(url, this.urlId).subscribe(result => {
          obj.docs = [...result];
          this.documents.push(obj);
        });
      }
    } else {
      return this.service.getBaseURL(url + this.urlId).subscribe(result => {
        obj.docs = [...result['results']];
        this.documents.push(obj);  
      });
    }
  }

  openUploadModal(col) {
    console.log(col, 'abcd');
    if (col.isGenericComponent) {
      this.isGenericComponent = true;
      this.isScreenShotComponent = true;
      this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': GENERIC_DOC_UPLOAD[col.formGroup], 'isGenericComponent': this.isGenericComponent, 'isScreenShotComponent': this.isScreenShotComponent });
    } else {
      this.isGenericComponent = false;
      this.isScreenShotComponent = false;
      switch (col.formGroup) {
        case 'uploadTicketDocs':
          localStorage.setItem('ticketId', this.urlId);
          this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': TICKETS_UPLOAD });
          break;
        default:
          break;
      }
    }
  }

  openFilePreviewModal(index, formIndex, form) {
    if (form.isGenericComponent) {
      this.currentDocArray = [...this.documents[formIndex].docs];
      this.currentFormGroup = GENERIC_DOC_UPLOAD[form.formGroup];
      this.dataShare.setFilePreviewModalState({ state: true, index });
      this.isGenericComponent = true;
      this.isScreenShotComponent = true;
    } else {
      this.isGenericComponent = false;
      this.isScreenShotComponent = false;
      switch (form.formGroup) {
        case 'uploadTicketDocs':
          this.currentDocArray = [...this.documents[formIndex].docs];
          this.currentFormGroup = TICKETS_UPLOAD;
          this.dataShare.setFilePreviewModalState({ state: true, index });
          break;
        default:
          break;
      }
    }
  }

  ngOnDestroy() {
    this.reloadSubscription.unsubscribe();
  }
}