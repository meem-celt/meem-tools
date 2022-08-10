/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { CacheService } from 'src/app/_services/cache.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { AppConfig } from 'src/app/app.config';

import { TicketDetailComponent } from './ticket-detail.component';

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
                ClientNameConventionService,
                PageComponentActionsService,
                AppConfig,
                UtilsService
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
        it ('should set all proper variables', () => {
            const result = {
                current_user_permission: 'some',
                content_type: {
                    model: 'lineitem'
                },
                object_id: 22039
            };
            component.getBaseData(result);
            expect(component.loaded).toBe(true);
        });
    });

    describe('submitForm', () => {
        let apiService: ApiService;
        let utilService: UtilsService;
        let dataShareService: DataShareService;

        beforeEach(() => {
            apiService = TestBed.inject(ApiService);
            utilService = TestBed.inject(UtilsService);
            dataShareService = TestBed.inject(DataShareService);
        });

        it ('update ticket success', () => {
            spyOn(apiService, 'patchBaseURL').and.returnValue(of());
            component.submitForm({});
            expect(component.isFormValid).toBe(false);
        });
        
        it ('update ticket failure', () => {
            spyOn(apiService, 'patchBaseURL').and.returnValue(throwError(() => new Error('some')));
            component.submitForm({});
            expect(component.isFormValid).toBe(true);
        });
    });
});
