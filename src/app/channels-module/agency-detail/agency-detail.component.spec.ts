/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { AgencyDetailComponent } from './agency-detail.component';

describe('AgencyDetailComponent', () => {
    let component: AgencyDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                AgencyDetailComponent,
                DataShareService,
                BreadcrumbService
            ]
        });
        component = TestBed.inject(AgencyDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.AGENCY);
            expect(component.metaDataConfig).toEqual({
                templateColumns: 3,
                isDetailPage: true,
                column: true
            });
        });
    });

    describe('getBaseData', () => {
        let result:any;

        it ('should set all proper variables logo image', () => {
            result = {
                current_user_permission: 'some',
                name: 'some',
                tags: [],
                logoImage: 'some'
            };
        });

        it ('should set all proper variables background color', () => {
            result = {
                current_user_permission: 'some',
                name: 'some',
                tags: []
            };
        });

        afterEach(fakeAsync(() => {
            component.getBaseData(result);
            expect(component.data).toBe(result);
            expect(component.loaded).toBe(true);
            tick(300);
        }));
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
