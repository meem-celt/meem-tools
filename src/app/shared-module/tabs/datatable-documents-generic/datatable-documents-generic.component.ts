import { Component, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute } from '@angular/router';
import { GENERIC_DOC_UPLOAD, TICKETS_UPLOAD } from 'src/app/_config/uploadConstants.config';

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
  isChannelsComponent = false;
  isScreenShotComponent = false;
  docTitle;
  permission: string;

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService, private cdr: ChangeDetectorRef) {
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true) {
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
    this.dataShare.getPermission().subscribe(permission => {
      this.permission = permission;
    })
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
        isChannelsComponent : this.meta[i].isChannelsComponent ? true : false,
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
          this.cdr.detectChanges();
        });
      } else if (obj.isChannelsComponent) {
        return this.service.getBaseURL(url + this.urlId + '/documents/?depth=1').subscribe(result => {
          obj.docs = [...result['results']];
          this.documents.push(obj);
          this.cdr.detectChanges();
        });
      } else {
        this.service.getAllGenericDocs(url, this.urlId).subscribe(result => {
          obj.docs = [...result];
          this.documents.push(obj);
          this.cdr.detectChanges();
        });
      }
    } else {
      return this.service.getBaseURL(url + this.urlId).subscribe(result => {
        obj.docs = [...result['results']];
        this.documents.push(obj);
        this.cdr.detectChanges();
      });
    }
  }

  openUploadModal(col) {
    if (col.isGenericComponent) {
      this.isGenericComponent = true;
      if (col.isScreenShotComponent) {
        this.isScreenShotComponent = true;
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': GENERIC_DOC_UPLOAD[col.formGroup], 'isGenericComponent': this.isGenericComponent, 'isScreenShotComponent': this.isScreenShotComponent });  
      } 
      if (col.isChannelsComponent) {
        this.isChannelsComponent = true;
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': col.formGroup, 'isGenericComponent': true, 'isChannelsComponent': true });
      }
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
      this.isGenericComponent = true;
      if (form.isScreenShotComponent) {
        this.currentDocArray = [...this.documents[formIndex].docs];
        this.currentFormGroup = GENERIC_DOC_UPLOAD[form.formGroup];
        this.dataShare.setFilePreviewModalState({ state: true, index });
        this.isScreenShotComponent = true;
        this.isChannelsComponent = false;
      }
      if (form.isChannelsComponent) {
        this.currentDocArray = [...this.documents[formIndex].docs];
        this.currentFormGroup = form.formGroup;
        this.dataShare.setFilePreviewModalState({ state: true, index });
        this.isScreenShotComponent = false;
        this.isChannelsComponent = true;
      }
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