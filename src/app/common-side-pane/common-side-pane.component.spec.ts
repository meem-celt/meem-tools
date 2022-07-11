/* Testing Modules */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BsModalService } from 'ngx-bootstrap/modal';

/* Services */
import { DataShareService } from '../_services/dataShare.service';
import { NotificationShare } from '../_services/notitificationShare.service';
import { ApiService } from '../_services/api.service';
import { FormUtilService } from '../_services/form-util.service';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { HttpClientService } from '../_services/http-client.service';
import { CacheService } from '../_services/cache.service';
import { ClientNameConventionService } from '../_services/clientNameConvention.service';
import { AppConfig } from '../app.config';

import { CommonSidePaneComponent } from './common-side-pane.component';

describe('CommonSidePaneComponent', () => {
    let component: CommonSidePaneComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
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
                ClientNameConventionService
            ]
        })
        component = TestBed.inject(CommonSidePaneComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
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

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            const paneData = {
                paneType: 'paneType',
                confirmOnClose: true,
                id: 'id',
                permission: 'permission'
            };
            component.paneData = paneData;
            component.ngOnInit();
            expect(component.paneType).toBe(paneData.paneType);
            expect(component.confirmOnClose).toBe(paneData.confirmOnClose);
            expect(component.id).toBe(paneData.id);
            expect(component.permission).toBe(paneData.permission);
        })
    })
})