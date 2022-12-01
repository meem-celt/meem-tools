import { AfterViewInit, ChangeDetectorRef, Component, Input, OnDestroy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-upload-button',
  templateUrl: './upload-button.component.html',
  styleUrls: ['./upload-button.component.scss']
})
export class UploadButtonComponent implements AfterViewInit, OnDestroy {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() formName: string;
  @Input() uploadFormGroup: string;
  uploadDocsInfo = [];
  currentDocArray = [];
  pageId;
  isExpand = false;
  isGenericComponent = false;
  isChannelsComponent = false;
  isScreenShotComponent = false;
  isFilePreview = false;
  docTitle;
  private routeSub: Subscription;
  permission: string;
  loaded: boolean = false;

  constructor(private dataShare: DataShareService,
    private service: ApiService, private utilService: UtilsService,
    private route: ActivatedRoute,private cdr: ChangeDetectorRef) {
    this.dataShare.getUploadDocsInfo().subscribe(result => {
      if (result['type']) {
        switch (result['type']) {
          case ('getDocsInfo'):
            this.uploadDocsInfo = result['value'];
            if (this.uploadDocsInfo.length > 0) {
              this.form.controls[this.fields.key].setErrors(null);
            } else {
              (this.fields?.required) ? this.form.controls[this.fields.key].setErrors({ required: true }) : '';
            }
            break;
          case ('reloadUpload'):
            this.getDocsInfo();
            break;
          case ('resetUpload'):
            this.uploadDocsInfo = [];
            break;
        }
      }
    });
  }

  ngAfterViewInit() {
    if (this.fields && this.fields.metaData) {
      this.isGenericComponent = this.fields.metaData['isGenericComponent'] ? true : false;
      this.isChannelsComponent = this.fields.metaData['isChannelsComponent'] ? true : false;
      this.isScreenShotComponent = this.fields.metaData['isScreenShotComponent'] ? true : false;
      this.docTitle = this.fields.metaData['docTitle'] ? this.fields.metaData['docTitle'] : '';
      this.isFilePreview = this.fields.metaData['isFilePreview'] ? true : false;
    }
    this.dataShare.getPermission().subscribe(permission=>{
      this.permission = permission;
    })
    this.getDocsInfo();
    this.cdr.detectChanges();
  }

  getDocsInfo() {
    if (this.fields && this.fields['metaData'] && !this.fields['metaData']['hiddenOnEdit']) {
      if (this.fields.url) {
        this.routeSub = this.route.params.subscribe(params => {
          if (params['id']) {
            this.pageId = params['id'];
          }
        });
        if (this.pageId || this.form['recordId']) {
          if(this.isGenericComponent) {
            this.service.getAllGenericDocs(this.fields.url, this.form['recordId'] || this.pageId).subscribe(result => {
              if (result && result.results) {
                this.uploadDocsInfo = result.results;
                this.loaded = true;
                this.dataShare.setDocumentUploadIndex(result.results);
              }
            });
          } else {
            switch(this.uploadFormGroup) {
              case 'uploadROLeadForm':
              case 'uploadROLeadFormInsidePane':
                this.service.getDocumentsArray('core/leadRoDoc/?lead=', this.form['recordId'] || this.pageId).subscribe(result => {
                  this.uploadDocsInfo = result.results;
                  this.loaded = true;
                });
              break;  
              case 'uploadTicketDocs':
                this.service.getDocumentsArray('core/ticketAttachments/?ticket=', this.form['recordId'] || this.pageId).subscribe(result => {
                  this.uploadDocsInfo = result.results;
                  this.loaded = true;
                });
              break;
            }
          }
        } else {
          this.loaded = true;
        }
      } else {
        this.loaded = true; 
      }
    } else {
      this.loaded = true;
    }
    this.cdr.detectChanges();
  }

  openUploadModal() {
    if (this.fields.metaData?.maxFiles && this.fields.metaData.maxFiles <= (this.uploadDocsInfo?.length ? this.uploadDocsInfo.length : 0)) {
      this.utilService.setToast('Maximum number of files allowed is ' + this.fields.metaData.maxFiles, 'error');
      return;
    }
    this.form.controls[this.fields.key].markAsTouched();
    this.dataShare.setUploadModal({
      'isOpened': true,
      'formGroupName': this.uploadFormGroup,
      'recordId': this.form['recordId'],
      'insidePane': this.fields.metaData['insidePane'] ? true : false,
      'isChannelsComponent': this.fields.metaData['isChannelsComponent'] ? true : false,
      'isGenericComponent': this.fields.metaData['isGenericComponent'] ? true : false,
      'isSidePaneEditMode': this.form['isEditForm'] ? true : false,
      'docs': undefined,
      'createMode': true,
      'maxFiles': this.fields.metaData?.maxFiles,
      'totalFiles': this.uploadDocsInfo?.length ? this.uploadDocsInfo.length : 0
    });
  }

  openEditUploadModal() {
    this.dataShare.setUploadModal({
      'isOpened': true,
      'formGroupName': this.uploadFormGroup,
      'recordId': this.form['recordId'],
      'insidePane': this.fields.metaData['insidePane'] ? true : false,
      'isChannelsComponent': this.fields.metaData['isChannelsComponent'] ? true : false,
      'isGenericComponent': this.fields.metaData['isGenericComponent'] ? true : false,
      'isSidePaneEditMode': this.form['isEditForm'] ? true : false,
      'docs': this.uploadDocsInfo,
      'currentDoc': 0
    });
  }

  openFilePreviewModal(index) {
    if(this.uploadDocsInfo.length === 1 && !this.isFilePreview) {
      this.openEditUploadModal();
    }
    if (this.uploadDocsInfo && this.uploadDocsInfo[index] && this.uploadDocsInfo[index].hasOwnProperty('id') && this.isFilePreview) {
      this.currentDocArray = this.uploadDocsInfo;
      this.dataShare.setFilePreviewModalState({ state: true, index });
    }
  }

  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
      this.dataShare.setUploadDocsInfo({ type: 'getDocsInfo', value: [] });
    }
  }
}