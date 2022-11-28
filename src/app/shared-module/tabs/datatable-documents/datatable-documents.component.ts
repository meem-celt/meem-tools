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
  activeTab = 'roDocs';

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
  clientDocName: string;
  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService, private utilsService: UtilsService, private router: Router,
    private cdr: ChangeDetectorRef) {
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true) {
        this.disabledConfig();
        this.getDocuments();
      }
    });
    this.clientDocName = this.utilsService.setClientNameConvention("RO");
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
    this.dataShare.getPermission().subscribe(permission=>{
      permission ? this.permission = permission : '';
    });
  }

  disabledConfig() {
    if (this.router.url.includes('leadDetail')) {
      this.isConfigDisabled = false;

      this.pageConfig.getButtonConfig('/core/leadDetail').subscribe(result => {
        if (result) {
          let buttonConfig = [];
          let editConfig = {};

          buttonConfig = result.reverse().filter(el => el['name'] == 'Upload IO Documents' );
          editConfig = buttonConfig[0];
          
          this.utilsService.disableCreateorEditButton(editConfig, 'isEdit').then(res => {
            if (res?.isDisabled) {
              this.isConfigDisabled = true;
              this.disabledMessage = res.snackbarMessage;
            }
            this.loaded = true;
            this.cdr.detectChanges();
          });
        }
      });
    } else {
      this.loaded = true;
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
    this.service.getRoAndSupportDocs(document['id']).subscribe(result => {
      this.utilsService.setToast("RO and Supporting Documents downloaded successfully", "success");
    })
  }

  getDocuments() {
    this.roDocuments = [];
    this.dealGridDocuments = [];
    this.supportingDocuments = [];

    if(this.urlId) {
      this.service.getDocumentsArray(this.roDocUrl, this.urlId).subscribe(result => {
        this.roDocuments = [...result.results];
        this.roDocuments.forEach((doc, index) => {
          this.service.getSupportingDocsForRODoc(doc.id).subscribe(result => {
            this.roDocuments[index]['supportingDocs'] = result.results;
            this.cdr.detectChanges();
          });
        });
        this.cdr.detectChanges();
      });
      this.service.getDocumentsArraySupporting(this.dealGridUrl, this.urlId).subscribe(result => {
        this.dealGridDocuments = [...result.results];
        this.cdr.detectChanges();
      });
      this.service.getDocumentsArraySupporting(this.supportingDocsUrl, this.urlId).subscribe(result => {
        this.supportingDocuments = [...result.results];
        this.cdr.detectChanges();
      });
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
