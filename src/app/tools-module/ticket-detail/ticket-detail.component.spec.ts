/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { CacheService } from 'src/app/_services/cache.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatTimePipe } from 'src/app/_pipes/formatTime/format-time.pipe';
import { AppConfig } from 'src/app/app.config';

import { TicketDetailComponent } from './ticket-detail.component';
import { of, throwError } from 'rxjs';

describe('TicketDetailComponent', () => {
    let component: TicketDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                TicketDetailComponent,
                DataShareService,
                BreadcrumbService,
                HttpClientService,
                CacheService,
                ApiService,
                UtilsService,
                ClientNameConventionService,
                PageComponentActionsService,
                PrefrencesService,
                FormatTimePipe,
                ChangeDetectorRef,
                AppConfig
            ]
        });
        component = TestBed.inject(TicketDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.TICKET_DETAILS);
        });
    });

    describe('getBaseData', () => {
        let result: any;
        
        it ('should set all proper variables lead', () => {
            result = {
                current_user_permission: 'some',
                content_type: {
                    model: 'lead'
                },
                object_id: 22039
            };
        });
        
        it ('should set all proper variables line item', () => {
            result = {
                current_user_permission: 'some',
                content_type: {
                    model: 'lineitem'
                },
                object_id: 22039
            };
        });
        
        it ('should set all proper variables campaign', () => {
            result = {
                current_user_permission: 'some',
                content_type: {
                    model: 'campaign'
                },
                object_id: 22039
            };
        });

        it ('should set all proper variables agency', () => {
            result = {
                current_user_permission: 'some',
                content_type: {
                    model: 'agency'
                },
                object_id: 22039
            };
        });

        afterEach(() => {
            component.getBaseData(result);
            expect(component.loaded).toBe(true);
        });
    });

    describe('getBaseData inside API set', () => {
        let result: any;
        let result2: any;
        let apiService: ApiService;

        beforeEach(() => {
            apiService = TestBed.inject(ApiService);
        });
        
        it ('should set all proper variables campaign', fakeAsync(() => {
            result2 = {
                name: 'some',
                lead: {}
            };
            spyOn(apiService, 'getBaseURL').and.returnValue(of(result2));
            result = {
                current_user_permission: 'some',
                content_type: {
                    model: 'campaign'
                },
                object_id: 22039
            };
            component.getBaseData(result);
            expect(component.data).toEqual(result2.lead);
            tick(300);
        }));

        it ('should set all proper variables agency', fakeAsync(() => {
            result2 = {
                name: 'some'
            };
            spyOn(apiService, 'getBaseURL').and.returnValue(of(result2));
            result = {
                current_user_permission: 'some',
                content_type: {
                    model: 'agency'
                },
                object_id: 22039
            };
            component.getBaseData(result);
            expect(component.data).toEqual(result2);
            tick(300);
        }));
    });

    describe('submitForm', () => {
        let apiService: ApiService;

        beforeEach(() => {
            apiService = TestBed.inject(ApiService);
        });

        it ('update ticket success', () => {
            spyOn(apiService, 'patchBaseURL').and.returnValue(of({}));
            component.submitForm({});
            expect(component.isFormValid).toBe(false);
        });
        
        it ('update ticket failure', () => {
            spyOn(apiService, 'patchBaseURL').and.returnValue(throwError(() => new Error('some')));
            component.submitForm({});
            expect(component.isFormValid).toBe(true);
        });
    });

    describe('ngOnDestroy', () => {
        it ('should call ngOnDestroy', () => {
            component.ngOnInit();
            const subscriptionSpy = spyOn(component.routeSubscription, 'unsubscribe');
            component.ngOnDestroy();
            expect(subscriptionSpy).toHaveBeenCalled();
        });
    });
});
