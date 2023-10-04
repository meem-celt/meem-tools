import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BulkWizardComponent } from './../wizard-module/bulk-wizard/bulk-wizard.component';
import { WizardComponent } from './../wizard-module/wizard/wizard.component';
import { CreativesModalComponent } from '../shared-module/creatives/creatives-modal.component';
import { CreativesNewModalComponent } from '../shared-module/creatives-new/creatives-new-modal.component';
import { BulkEditModalComponent } from '../shared-module/bulk-edit-modal/bulk-edit-modal.component';
import { FileIngestionSystemComponent } from '../tools-module/file-ingestion-system/file-ingestion-system.component';
import { DataShareService } from './dataShare.service';
import { UtilsService } from './utils.service';
import { PageComponentActionsService } from './pageConfig.service';
import { ApiService } from './api.service';
import { DOC_UPLOAD, GENERIC_DOC_UPLOAD } from 'src/app/_config/uploadConstants.config';
import { DatatableConfig } from '../_config/datatable.config';
import { Utility } from 'src/app/_helper/utils';

@Injectable({
    providedIn: 'root'
})
export class FormUtilService {
    constructor(
        private modalService: BsModalService,
        private utilService: UtilsService,
        private dataShare: DataShareService,
        private router: Router,
        private pageConfig: PageComponentActionsService,
        private api: ApiService
    ) { }

    async setCreateEntityForm(config: any, checkDisabled: boolean, editData: any, extraOptions: any) {
        let activeUrl = '';
        let id: string;
        let open = true;
        let configDisabled = {
            'isConfigDisabled': false,
            'errorMessage': ''
        };

        if (!editData || Object.keys(editData).length === 0) {
            [activeUrl, id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
        } else {
            activeUrl = 'isEdit';
            id = editData['id'];
            if (extraOptions?.permission && extraOptions['permission'] == 'view') {
                configDisabled['isConfigDisabled'] = true;
                configDisabled['errorMessage'] = `You don't have permission to ${config.name.toLowerCase()}`;
            }
        }
        id = extraOptions?.id ?? id;
        if (config.meta) {
            if (config.meta['checkFormType']) {
                await this.setFormType(config, id).then(res => {
                    config = res;
                });
            }
            if (config.meta['extraOptions']) {
                Object.assign(extraOptions, config.meta['extraOptions']);
            }
        }
        
        if (config.meta && config.meta.hasOwnProperty('restrictToOne')) {
            config.meta['activeUrl'] = activeUrl;
            config.meta['urlId'] = id; 
            let exist = await this.checkForExistingEntity(config.meta);
            if (exist) {
                return;
            }
        }

        if (checkDisabled) {
            await this.utilService.disableCreateorEditButton(config, activeUrl, id).then(res => {
                if (res && res['isDisabled']) {
                    configDisabled['isConfigDisabled'] = res['isDisabled'];
                    open = res['open'];
                    if (res['snackbarMessage']) {
                        configDisabled['errorMessage'] = res['snackbarMessage'];
                        this.utilService.setToast(res['snackbarMessage']);
                    }
                }
            });

            if (!open) {
                return;
            }
        }

        switch (config.type) {
            case 'bulkWizard':
                this.modalService.show(BulkWizardComponent, {
                    id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                    ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
                });
                break;
            case 'singleEntityFormWizard':
            case 'lineItemWizard':
                this.modalService.show(WizardComponent, {
                    id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                    ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
                });
                break;
            case 'creativesModal':
                this.modalService.show(CreativesModalComponent, {
                  id: 12, class: 'modal-dialog-centered modal-md popup-modal-width',
                  ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
                });
                break;
            case 'creativesNewModal':
                this.modalService.show(CreativesNewModalComponent, {
                    id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                    ignoreBackdropClick: true, keyboard: false
                });
                break;
            case 'bulkEditModal':
                this.modalService.show(BulkEditModalComponent, {
                  id: 12, class: 'modal-dialog-centered modal-md popup-modal-width',
                  ignoreBackdropClick: true, keyboard: false, initialState: { ...extraOptions }
                });
                break;
            case 'sidePane':
                // let options = config.key == 'createMeetingActionItems' ? { 'paneType': DatatableConfig.ACTIONITEM, 'isActionItemPane': true } : { 'paneType': DatatableConfig.FORMPANE };
                this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': this.router.url, 'paneType': DatatableConfig.FORMPANE, 'data':{'key': config.key, ...editData, ...configDisabled, ...extraOptions} });
                break;
            case 'popupForm':
                this.dataShare.showDialogBox({
                    formName: config.key,
                    ...extraOptions,
                    actions: [
                        {
                            text: "Cancel",
                            class: "btn btn-light btn-lg sbh-14 d-color me-2"
                        }, {
                            text: "Duplicate",
                            closeable: false,
                            class: "btn btn-primary sbh-14 btn-lg",
                            submit: true
                        }
                    ]
                });
                break;
            case 'documentUpload':
                this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': DOC_UPLOAD[config.formName] });
                break;
            case 'isGenericComponent':
                this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': GENERIC_DOC_UPLOAD[config.formName], 'isGenericComponent': true, 'isScreenShotComponent' : config.meta?.['isScreenShotComponent'] ? config.meta['isScreenShotComponent'] : false });
                break;
            case 'link':
                window.open(config.redirectionURL, '_blank');
                break;
            case 'routeLink':
            case 'detailPage':
                if (config?.['meta'] && config.meta?.['isStateToBePassed']) {
                    this.router.navigateByUrl(config.redirectionURL, { state: { formGroupConfig: config } });
                } else {
                    this.router.navigateByUrl(config.redirectionURL);
                }
                break;  
            case 'fileIngestion':
                this.modalService.show(FileIngestionSystemComponent, {
                    id: 12, class: 'modal-lg d-flex align-items-center h-100',
                    ignoreBackdropClick: true, keyboard: false,
                    initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
                });
                break;
            case 'SIMPLEBULKWIZARD':
            case 'bulkCreateFromDatatableWizard':    
                this.modalService.show(WizardComponent, {
                    id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                    ignoreBackdropClick: true, keyboard: false, initialState: { ...extraOptions }
                });
                break;    
            default:
                break;
        }
    }

    setCreateEditForm(id: any, url: string, permission?:string) {
        this.pageConfig.getButtonConfig('isEdit').subscribe(async result => {
            if (result) {
                let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == url)));
                if (config && config['type']) {
                    let editData = {
                        id: id
                    };
                    this.setCreateEntityForm(config, true, editData, {permission:permission});
                }
            }
        });
    }

    async checkForExistingEntity(result) {
        let index = result.routeCheck.findIndex(ele => result.activeUrl.includes(ele));
        let exist = false;
        if (result.activeUrl && index > -1 && result.urlId) {
          let url = result.restrictUrl + this.api.toQueryParams({ object_id: result.urlId });
          await lastValueFrom(this.api.getBaseURL(url)).then(res => {
            if (res > 0) {
              this.utilService.setToast(result.restrictMsg);
              exist = true;
            }
          })
        } 
        return exist;
      }

    setDuplicateEntityForm(url: any, id: string) {
        this.pageConfig.getButtonConfig('isDuplicate').subscribe(async result => {
            let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == url)));
            if (config && config.type) {
                let duplicateData = {
                    id: id,
                    duplicateData: true
                }
                this.setCreateEntityForm(config, true, {}, duplicateData);
            }
        });
    }

    async setFormType(buttonConfig: any, objectId?: any) {
        const route = this.router.url.split('/');
        const id = objectId || route[route.length - 1];
        const param = buttonConfig['meta']['checkFormType']['param'];
        const url = buttonConfig['meta']['checkFormType']['url'] + 'id=' + id + '&fields=' + param + '&';
        let typeConfig = buttonConfig;

        await lastValueFrom(this.api.getBaseURL(url)).then(result => {
            if (result && result.results) {
                const type = result.results[0][param];
                let config = buttonConfig['meta']['checkFormType']['formTypeMapping'].find((el: any) => el.value === type);

                if (config) {
                    typeConfig.type = config.type;
                    typeConfig.key = config.key;
                    typeConfig.name = config.name;
                    typeConfig.formName = config.formName;
                }
            }
        });

        return typeConfig;
    }
}
