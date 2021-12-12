import { Injectable } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BulkWizardComponent } from '../bulk-wizard-module/bulk-wizard/bulk-wizard.component';
import { WizardComponent } from '../wizard-module/wizard/wizard.component';
import { WizardMainComponent } from '../wizard-single-entity/wizard-main/wizard-main.component';
import { DataShareService } from './dataShare.service';
import { UtilsService } from './utils.service';
import { DOC_UPLOAD, GENERIC_DOC_UPLOAD } from '../shared-module/upload-modal/uploadConstants';
import { Router } from '@angular/router';
import { Utility } from 'src/app/_helper/utils';
import { PageComponentActionsService } from './pageConfig.service';

@Injectable({
    providedIn: 'root'
})
export class FormUtilService {
    constructor(
        private modalService: BsModalService,
        private utilService: UtilsService,
        private dataShare: DataShareService,
        private router: Router,
        private pageConfig: PageComponentActionsService
    ) { }

    async setCreateEntityForm(config: any, checkDisabled: boolean, editData: any, extraOptions: any) {
        // this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });
        let activeUrl = '';
        let id;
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
        }
        
        if (checkDisabled) {
            await this.utilService.disableCreateorEditButton(config, activeUrl, id).then(res => {
                if (res && res['isDisabled']) {
                    configDisabled['isConfigDisabled'] = res['isDisabled'];
                    open = res['open'];
                    if (res['snackbarMessage']) {
                        configDisabled['errorMessage'] = res['snackbarMessage'];
                        this.utilService.setToast(res['snackbarMessage'], 'error');
                    }
                }
            });
            
            if (!open) {
                return;
            }
        }

        switch (config.type) {
            case 'bulkWizard':
                localStorage.removeItem(config.sessionStorage);
                this.modalService.show(BulkWizardComponent, {
                    id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                    ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
                });
                break;
            case 'singleEntityFormWizard':
                localStorage.removeItem(config.sessionStorage);
                this.modalService.show(WizardMainComponent, {
                    id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                    ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
                });
                break;
            case 'formWizard':
                localStorage.removeItem(config.sessionStorage);
                this.modalService.show(WizardComponent, {
                    id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                    ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, ...editData, ...configDisabled, ...extraOptions }
                });
                break;
            case 'lineItemWizard':
                localStorage.removeItem(config.sessionStorage);
                this.dataShare.toggleWizardState({ 'open': true, 'type': config.formName, 'title': config.name, 'createAnother': true, 'customDisplayData': false, ...editData, ...configDisabled, ...extraOptions });
                break;
            case 'sidePane':
                if (!editData || Object.keys(editData).length === 0) {
                    this.dataShare.toggleAddState({ 'isOpened': true, 'key': config.key, 'navigationUrl': config.redirectionURL, ...configDisabled, ...extraOptions });
                } else {
                    this.dataShare.toggleEditPaneFromDTState({ 'isOpened': true, 'key': config.key, ...editData, ...configDisabled, ...extraOptions });
                }
                // this.dataShare.toggleSidePaneState({ 'isOpened': true, 'key': config.key, ...editData, ...configDisabled, ...extraOptions });
                break;
            case 'documentUpload':
                this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': DOC_UPLOAD[config.formName] });
                break;
            case 'isGenericComponent':
                this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': GENERIC_DOC_UPLOAD[config.formName], 'isGenericComponent': true });
                break;
            case 'link':
                window.open(config.redirectionURL, '_blank');
                break;
            case 'routeLink':
                this.router.navigateByUrl(config.redirectionURL);
                break;
            default:
                break;
        }
    }

    setCreateEditForm(id: any, url: string) {
        this.pageConfig.getButtonConfig('isEdit').subscribe(async result => {
            if (result) {
                let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == url)));
        
                if (config && config['type']) {
                    let editData = {
                        id: id
                    };
                    this.setCreateEntityForm(config, true, editData, {});
                }
            }
        });
    }

    setDuplicateEntityForm(formName, id, leadId?:any) {
        let config;
        this.pageConfig.getButtonConfig('isSideHeader').subscribe((result: any) => {
            config = result.find(ele => ele.key == formName);
            if (config && config.type) {
                switch (config.type) {
                    case 'lineItemWizard':
                        this.utilService.disableCreateorEditButton(config, '/core/leadDetail', leadId).then(isDisabled => {
                            if (isDisabled) {
                                if (config['snackbarMessage']) {
                                    this.utilService.setToast(config['snackbarMessage'], 'error');
                                }
                                return;
                            } else {
                                this.dataShare.toggleWizardState({ 'open': true, 'id': id, 'type': config.formName, 'title': config.name, 'createAnother': true, 'customDisplayData': false, 'duplicateData': true });
                            }
                        });
            
                        break;
                    case 'singleEntityFormWizard':
                        localStorage.removeItem(config.sessionStorage);
                        this.modalService.show(WizardMainComponent, {
                            id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
                            ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key, id: id, 'duplicateData': true }
                        });
            
                        break;
                }
            }
        });
    }
}
