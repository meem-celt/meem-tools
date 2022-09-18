import { Component, OnInit, OnDestroy, Input, ChangeDetectorRef } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING } from 'src/app/_config/uploadConstants.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-datatable-documents',
  templateUrl: './datatable-documents.component.html',
  styleUrls: ['./datatable-documents.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class DatatableDocumentsComponent implements OnInit, OnDestroy {
  loaded: boolean = false;
  urlId: string;
  activeTab:string = 'roDocs';

  reloadSubscription: Subscription;

  // Document Arrays
  roDocuments = [];
  dealGridDocuments = [];
  supportingDocuments = [];

  // For File Preview
  currentDocArray = [];
  currentFormGroup = '';
  docPreviewHover: boolean = false;

  @Input() roDocUrl = '';
  @Input() dealGridUrl = '';
  @Input() supportingDocsUrl = '';

  uploadFormGroup: string = '';
  permission: string;
  isConfigDisabled = false;
  disabledMessage: string;
  typeRo = false;

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService, private utilsService: UtilsService, private router: Router,
    private cdr: ChangeDetectorRef) {
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true) {
        this.disabledConfig();
        this.getDocuments();
      }
    });
  }

  ngAfterViewInit() {
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
        this.getDocuments();
      }
    });
  }

  ngOnInit(): void {
    this.disabledConfig();
    this.loaded = true;
    this.dataShare.getPermission().subscribe(permission=>{
      permission ? this.permission = permission : '';
    });
  }

  disabledConfig() {
    if (this.router.url.includes('leadDetail')) {
      this.isConfigDisabled = false;

      this.pageConfig.getButtonConfig('isEdit').subscribe(result => {
        if (result) {
          let buttonConfig = [];
          let editConfig = {};

          result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === '/core/leadDetail') { buttonConfig.push(el) } }));
          editConfig = buttonConfig[0];
          
          this.utilsService.disableCreateorEditButton(editConfig, 'isEdit').then(res => {
            if (res && res['isDisabled']) {
              this.isConfigDisabled = true;
              this.disabledMessage = 'Approvals need to be revoked to add documents for this lead';
            }
            this.cdr.detectChanges();
          });
          if (editConfig['meta']?.['roCreateCheck']) {
            let id = this.utilsService.getIdFromRoute();
            this.service.getBaseURL(editConfig['meta']['roCreateCheck']['url'].replace('$id', id)).subscribe(result => {
              let disabled = false;
              eval(editConfig['meta']['roCreateCheck']['eval']);
              if (disabled) {
                this.isConfigDisabled = true;
                this.disabledMessage = editConfig['meta']['roCreateCheck']['message'];
              }
            });
          }
        }
      });
    }
  }

  setActiveTab(tab) {
    this.activeTab = tab;
  }

  checkIfImage(filename) {
    if(filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }

  handleDownload(document) {
    if (this.checkIfImage(document['documentName'])) {
      window.open(document['document'], '_blank');
    } else {
      window.open(document['documentUrl'], '_blank');
    }
  }

  getDocuments() {
    this.roDocuments = [];
    this.dealGridDocuments = [];
    this.supportingDocuments = [];

    if(this.urlId) {
      this.service.getDocumentsArray(this.roDocUrl, this.urlId).subscribe(result => {
        this.roDocuments = [...result.results];
        this.cdr.detectChanges();
      })
      this.service.getDocumentsArraySupporting(this.dealGridUrl, this.urlId).subscribe(result => {
        this.dealGridDocuments = [...result.results];
        this.cdr.detectChanges();
      })
      this.service.getDocumentsArraySupporting(this.supportingDocsUrl, this.urlId).subscribe(result => {
        this.supportingDocuments = [...result.results];
        this.cdr.detectChanges();
      })
    }
  }

  openUploadModal(form) {
    switch (form) {
      case 'uploadRODocuments':
        if (this.isConfigDisabled) {
          this.utilsService.setToast(this.disabledMessage, 'error');
        } else {
          this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_RO });
        }
        break;
      case 'uploadDealGrid':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_DEAL_GRID });
        break;
      case 'uploadSupportingDocs':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_SUPPORTING });
        break;
      default:
        break;
    }
  }

  openFilePreviewModal(index, type) {
    switch (type) {
        case 'uploadRODocuments':
          this.typeRo = true;
          this.currentDocArray = [...this.roDocuments];
          this.currentFormGroup = LEAD_UPLOAD_RO;
          this.dataShare.setFilePreviewModalState({ state: true, index });
          break;
        case 'uploadDealGrid':
          this.typeRo = false;
          this.currentDocArray = [...this.dealGridDocuments];
          this.currentFormGroup = LEAD_UPLOAD_DEAL_GRID;
          this.dataShare.setFilePreviewModalState({ state: true, index });
          break;
        case 'uploadSupportingDocs':
          this.typeRo = false;
          this.currentDocArray = [...this.supportingDocuments];
          this.currentFormGroup = LEAD_UPLOAD_SUPPORTING;
          this.dataShare.setFilePreviewModalState({ state: true, index });
          break;
        default:
          break;
    }
  }

  ngOnDestroy() {
    this.reloadSubscription.unsubscribe();
  }
}
