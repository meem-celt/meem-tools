/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { CacheService } from 'src/app/_services/cache.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { AppConfig } from 'src/app/app.config';

import { LineItemDetailComponent } from './line-item-detail.component';

describe('LineItemDetailComponent', () => {
    let component: LineItemDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                LineItemDetailComponent,
                DataShareService,
                BreadcrumbService,
                PageComponentActionsService,
                HttpClientService,
                CacheService,
                AppConfig,
                ChangeDetectorRef
            ]
        });
        component = TestBed.inject(LineItemDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.LINE_ITEM_DETAIL);
            expect(component.preset).toBe('LineItemTargetingPreset');
        });
    });

    describe('getBaseData', () => {
        it ('should set all proper variables', () => {
            const result = {
                current_user_permission: 'some',
                name: 'some',
                lead: {
                    advertiser: {
                        name: 'some'
                    },
                    brand: {
                        name: 'some'
                    }
                },
                lineItemOption: {
                    name: 'some'
                },
                content_type_id: 5,
                lineitem_type: 'some',
                targetingJSON: {}
            };
            component.getBaseData(result);
            expect(component.data).toBe(result);
            expect(component.loaded).toBe(true);
            expect(component.targetingData).toBe(result.targetingJSON);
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
