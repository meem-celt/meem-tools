/* Testing Modules */

import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { of, throwError } from 'rxjs';

/* Services */
import { DataShareService } from '../_services/dataShare.service';
import { NotificationShare } from '../_services/notitificationShare.service';
import { ApiService } from '../_services/api.service';
import { FormUtilService } from '../_services/form-util.service';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { HttpClientService } from '../_services/http-client.service';
import { CacheService } from '../_services/cache.service';
import { ClientNameConventionService } from '../_services/clientNameConvention.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { StartupService } from '../_services/startUp.service';
import { UserService } from '../_services/user.service';
import { FormatTimePipe } from '../_pipes/formatTime/format-time.pipe';
import { AppConfig } from '../app.config';
import { DatatableConfig } from '../_config/datatable.config';

import { CommonSidePaneComponent } from './common-side-pane.component';
import { LeadDetailComponent } from '../core-module/lead-detail/lead-detail.component';

describe('CommonSidePaneComponent', () => {
    let component: CommonSidePaneComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule.withRoutes(
                    [{path: 'core/leadDetail/:id', component: LeadDetailComponent}]
                ),
                ReactiveFormsModule,
            ],
            providers: [
                CommonSidePaneComponent,
                DataShareService,
                NotificationShare,
                ApiService,
                HttpClientService,
                FormUtilService,
                PageComponentActionsService,
                CacheService,
                AppConfig,
                BsModalService,
                ClientNameConventionService,
                PrefrencesService,
                StartupService,
                UserService,
                FormatTimePipe,
                ChangeDetectorRef
            ]
        })
        component = TestBed.inject(CommonSidePaneComponent);
        component.cdr = TestBed.inject(ChangeDetectorRef);
        component.cdr.detectChanges = () => { };
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    })

    describe('ngOnInit', () => {
        let dataShare: DataShareService;
        let router: Router;
        const response1 = {
            isOpened: true,
            paneType: 'paneType',
            confirmOnClose: true,
            id: 'id',
            permission: 'permission',
            currentTab: 'tab'
        };
        const response2 = {
            paneType: 'paneType',
            confirmOnClose: true,
            id: 'id',
            permission: 'permission',
            currentTab: 'tab',
            expandSidePane: true,
            isOpened: false,
            reloadTab: true
        };
        const response3 = {
            paneType: 'paneType',
            confirmOnClose: true,
            id: 'id',
            permission: 'permission',
            currentTab: 'tab',
            expandSidePane: true,
            isOpened: false,
            redirectUrl: '/core/leadDetail/',
            navigateId: 5
        };
        const response4 = {
            paneType: 'paneType',
            confirmOnClose: true,
            id: 'id',
            permission: 'permission',
            currentTab: 'tab',
            expandSidePane: true,
            isOpened: false,
            redirectUrl: '/core/leadDetail',
            queryParams: { test: 'url' }
        };

        beforeEach(() => {
            dataShare = TestBed.inject(DataShareService);
            router = TestBed.inject(Router);
        })

        it ('should set all variables correctly', () => {
            const dataShareSpy = spyOn(dataShare, 'getToggleCommonSidePaneState').and.returnValue(of(response1));
            component.ngOnInit();
            expect(document.querySelector("body").className).toBe('overflow-y-hidden');
            expect(component.paneData).toEqual(response1);
            expect(component.isPaneOpen).toBe(response1.isOpened);
        });

        it ('should set all variables correctly', () => {
            const dataShareSpy = spyOn(dataShare, 'getToggleCommonSidePaneState').and.returnValue(of(response2));
            component.ngOnInit();
            expect(document.querySelector("body").className).toBe('overflow-y-auto');
            expect(component.isPaneOpen).toBe(response2.isOpened);
        });

        it ('should set all variables correctly', fakeAsync(() => {
            const dataShareSpy = spyOn(dataShare, 'getToggleCommonSidePaneState').and.returnValue(of(response3));
            const routerSpy = spyOn(router, 'navigateByUrl');
            component.ngOnInit();
            expect(document.querySelector("body").className).toBe('overflow-y-auto');
            expect(component.isPaneOpen).toBe(response3.isOpened);
            tick(2000);
            expect(routerSpy).toHaveBeenCalledWith(response3['redirectUrl'] + response3['navigateId']);
        }));

        it ('should set all variables correctly', fakeAsync(() => {
            const dataShareSpy = spyOn(dataShare, 'getToggleCommonSidePaneState').and.returnValue(of(response4));
            const routerSpy = spyOn(router, 'navigate');
            component.ngOnInit();
            expect(document.querySelector("body").className).toBe('overflow-y-auto');
            expect(component.isPaneOpen).toBe(response4.isOpened);
            tick(2000);
            expect(routerSpy).toHaveBeenCalledWith([response4['redirectUrl']], { queryParams: response4['queryParams'] });
        }));
    });

    describe('setValues', () => {
        it ('should set all variables correctly', () => {
            const paneData = {
                paneType: DatatableConfig.APPROVALPANE,
                confirmOnClose: true,
                id: 'id',
                permission: 'permission',
                currentTab: 'tab'
            };
            component.paneData = paneData;
            component.setValues();
            expect(component.paneType).toBe(paneData.paneType);
            expect(component.confirmOnClose).toBe(paneData.confirmOnClose);
            expect(component.id).toBe(paneData.id);
            expect(component.currentTab).toBe(paneData.currentTab);
            expect(component.permission).toBe(paneData.permission);
        })

        it ('should set all variables correctly', () => {
            const paneData = {
                paneType: DatatableConfig.PACKAGES,
                confirmOnClose: true,
                id: 'id',
                permission: 'permission',
                currentTab: 'tab'
            };
            component.paneData = paneData;
            component.setValues();
            expect(component.paneType).toBe(paneData.paneType);
            expect(component.confirmOnClose).toBe(paneData.confirmOnClose);
            expect(component.id).toBe(paneData.id);
            expect(component.currentTab).toBe(paneData.currentTab);
            expect(component.permission).toBe(paneData.permission);
        })

        it ('should set all variables correctly', () => {
            const paneData = {
                paneType: DatatableConfig.LEAD_DETAILS,
                confirmOnClose: true,
                id: 'id',
                permission: 'permission',
                currentTab: 'tab',
                showLeadSummary: null
            };
            component.paneData = paneData;
            component.setValues();
            expect(component.paneType).toBe(paneData.paneType);
            expect(component.confirmOnClose).toBe(paneData.confirmOnClose);
            expect(component.id).toBe(paneData.id);
            expect(component.currentTab).toBe(paneData.currentTab);
            expect(component.permission).toBe(paneData.permission);
        })
    })

    describe('getEntryLevel', () => {        
        it('should return leadDetail if entry level is Lead', () => {
            expect(component.getEntryLevel('Lead')).toBe('leadDetail');
        });
        it('should return campaignDetail if entry level is Campaign', () => {
            expect(component.getEntryLevel('Campaign')).toBe('campaignDetail');
        })
    })

    describe('openEditPane', () => {
        it('should set all proper variables', () => {
            const closeSpy = spyOn(component, 'close');
            const toggleEditSpy = spyOn(component, 'toggleEdit');
            const event = {'permission' : 'some'};
            component.openEditPane(event);
            expect(closeSpy).toHaveBeenCalled();
            expect(component.permission).toBe(event.permission);
            expect(toggleEditSpy).toHaveBeenCalledWith(component.editConfig);
        })
    })

    describe('close', () => {
        let dataShare: DataShareService;
        let notificationShare: NotificationShare;
        let dataShareSpy;
        let notificationShareSpy;

        beforeEach(() => {
            dataShare = TestBed.inject(DataShareService);
            notificationShare = TestBed.inject(NotificationShare);
            dataShareSpy = spyOn(dataShare, 'toggleCommonSidePaneState');
            notificationShareSpy = spyOn(notificationShare, 'setReports');
        });

        it('should return value', () => {
            component.paneType = DatatableConfig.REPORT;
            component.close();
            expect(dataShareSpy).toHaveBeenCalledWith({ 'isOpened': false });
            expect(notificationShareSpy).toHaveBeenCalledWith(false);
        });

        it('should return value', fakeAsync(() => {
            component.paneType = DatatableConfig.REVENUEPANE;
            component.paneData = { editLevel: true };
            component.close();
            expect(dataShareSpy).toHaveBeenCalledWith({ 'isOpened': false });
            tick(500);
            expect(dataShareSpy).toHaveBeenCalled();
        }))
    })
    
    describe('getSidePaneName', () => {
        it('should return value', () => {
            component.paneType = DatatableConfig.APPROVALPANE;
            let result = component.getSidePaneName();
            expect(result).toBe('Lead Detail Pane');
        });
    })
    
    describe('getPaneClass', () => {
        it('should return value true', () => {
            let result = component.getPaneClass(DatatableConfig.REVENUEPANE);
            expect(result).toBe(true);
        });
        
        it('should return value false', () => {
            let result = component.getPaneClass(DatatableConfig.APPROVALPANE);
            expect(result).toBe(false);
        });
    })
    
    describe('openEditPane', () => {
        it('should return value', () => {
            const closeSpy = spyOn(component, 'close');
            component.openEditPane({});
            expect(closeSpy).toHaveBeenCalled();
        });
    })
    
    describe('toggleEdit', () => {
        it('should return value', fakeAsync(() => {
            component.toggleEdit({ type: 'test' });
            expect(component.isDisabled).toBe(true);
            tick(2000);
            expect(component.isDisabled).toBe(false);
        }));
    })
    
    describe('dialogToClose', () => {
        let dataShare: DataShareService;
        let dataShareSpy;

        beforeEach(() => {
            dataShare = TestBed.inject(DataShareService);
            dataShareSpy = spyOn(dataShare, 'showDialogBox');
        });

        it('should return value', fakeAsync(() => {
            component.dialogToClose();
            expect(dataShareSpy).toHaveBeenCalled();
        }));
    })
    
    describe('config', () => {
        let pageConfig: PageComponentActionsService;
        let apiService: ApiService;
        let pageConfigSpy;
        let apiServiceSpy;
        let response: any = [
            {
                type: 'type',
                meta: {
                    checkIfButtonDisabled: {
                        url: 'url'
                    }
                },
                identifier: [
                    {
                        name: 'name'
                    }
                ]
            }
        ];

        beforeEach(() => {
            pageConfig = TestBed.inject(PageComponentActionsService);
            apiService = TestBed.inject(ApiService);
            pageConfigSpy = spyOn(pageConfig, 'getButtonConfig').and.returnValue(of(response));
        });

        it('should return value', fakeAsync(() => {
            apiServiceSpy = spyOn(apiService, 'getBaseURL').and.returnValue(of({results:[{}]}));
            component.config('name');
            tick(500);
            expect(component.isEdit).toBe(false);
            expect(component.editConfig).toEqual({
                type: 'type',
                meta: {
                    checkIfButtonDisabled: {
                        url: 'url'
                    }
                },
                identifier: [
                    {
                        name: 'name'
                    }
                ]
            });
        }));

        it('should return value', fakeAsync(() => {
            apiServiceSpy = spyOn(apiService, 'getBaseURL').and.returnValue(throwError(() => of({})));
            component.config('name');
            tick(500);
            expect(component.isEdit).toBe(true);
            expect(component.editConfig).toEqual({
                type: 'type',
                meta: {
                    checkIfButtonDisabled: {
                        url: 'url'
                    }
                },
                identifier: [
                    {
                        name: 'name'
                    }
                ]
            });
        }));
    })
})
