/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { TicketDetailComponent } from './ticket-detail.component';
import { of, throwError } from 'rxjs';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { CacheService } from 'src/app/_services/cache.service';
import { AppConfig } from 'src/app/app.config';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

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
                ApiService,
                HttpClientService,
                CacheService,
                AppConfig,
                PageComponentActionsService,
                ClientNameConventionService,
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
                'content_type': {
                    'model': 'lineitem'
                }
            };
            component.getBaseData(result);
            expect(component.loaded).toBe(true);
        });
    });

    describe('submitForm', () => {
        it ('update ticket success', () => {
            let apiService: ApiService = TestBed.inject(ApiService);
            spyOn(apiService, 'patchBaseURL').and.returnValue(of());
            component.submitForm({});
            expect(component.isFormValid).toBe(false);
        });
        
        it ('update ticket failure', () => {
            let apiService: ApiService = TestBed.inject(ApiService);
            spyOn(apiService, 'patchBaseURL').and.returnValue(throwError(() => new Error('some')));
            component.submitForm({});
            expect(component.isFormValid).toBe(true);
        });
    });
});
