/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { AdvertiserDetailComponent } from './advertiser-detail.component';

describe('AdvertiserDetailComponent', () => {
    let component: AdvertiserDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                AdvertiserDetailComponent,
                DataShareService,
                BreadcrumbService
            ]
        });
        component = TestBed.inject(AdvertiserDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.ADVERTISER);
            expect(component.metaDataConfig).toEqual({
                templateColumns: 3,
                isDetailPage: true,
                column: true
            });
        });
    });

    describe('getBaseData', () => {
        it ('should set all proper variables', () => {
            const result = {
                current_user_permission: 'some',
                name: 'some',
                tags: [],
                logoImage: 'some'
            };
            component.getBaseData(result);
            expect(component.data).toBe(result);
            expect(component.loaded).toBe(true);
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
