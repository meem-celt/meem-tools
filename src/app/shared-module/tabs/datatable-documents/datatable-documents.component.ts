import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING } from '../../upload-modal/uploadConstants';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-datatable-documents',
  templateUrl: './datatable-documents.component.html',
  styleUrls: ['./datatable-documents.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class DatatableDocumentsComponent implements OnInit {
  public loaded: boolean = false;
  public urlId: string;

  public reloadSubscription;

  // Document Arrays
  public roDocuments = [];
  public dealGridDocuments = [];
  public supportingDocuments = [];

  // For File Preview
  public currentDocArray = [];
  public currentFormGroup = '';

  @Input() public roDocUrl = '';
  @Input() public dealGridUrl = '';
  @Input() public supportingDocsUrl = '';

  public uploadFormGroup: string = '';

  public isConfigDisabled = false;
  public typeRo = false;

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService, private utilsService: UtilsService, private router: Router) {
    this.reloadSubscription = this.dataShare.getDocumentsTab().subscribe(result => {
      if (result) {
        this.disabledConfig();
        this.roDocuments = [];
        this.dealGridDocuments = [];
        this.supportingDocuments = [];
        this.getDocuments();
      }
    })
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
  }

  disabledConfig() {
    if (this.router.url.includes('leadDetail')) {
      this.pageConfig.getButtonConfig('isEdit').subscribe(result => {
        if (result) {
          let buttonConfig = [];
          let editConfig = {};

          result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === '/core/leadDetail') { buttonConfig.push(el) } }));
          editConfig = buttonConfig[0];
          
          this.utilsService.disableCreateorEditButton(editConfig, 'isEdit').then(res => {
            if (res && res['isDisabled']) {
              this.isConfigDisabled = true;
            }
          });
        }
      });
    }
  }

  getDocuments() {
    this.service.getDocumentsArray(this.roDocUrl, this.urlId).subscribe(result => {
      this.roDocuments = [...result.results];
    })
    this.service.getDocumentsArraySupporting(this.dealGridUrl, this.urlId).subscribe(result => {
      this.dealGridDocuments = [...result.results];
    })
    this.service.getDocumentsArraySupporting(this.supportingDocsUrl, this.urlId).subscribe(result => {
      this.supportingDocuments = [...result.results];
    })
  }

  openUploadModal(form) {
    switch (form) {
      case 'uploadRODocuments':
        if (this.isConfigDisabled) {
          this.utilsService.clearToast();
          this.utilsService.setToast('Approvals need to be revoked to add documents for this lead', 'error');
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
}
