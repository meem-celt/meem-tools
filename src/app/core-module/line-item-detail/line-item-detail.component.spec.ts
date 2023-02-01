/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { of, throwError } from 'rxjs';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActions, PageComponentActionsService } from 'src/app/_services/pageConfig.service';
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
        component.cdr = TestBed.inject(ChangeDetectorRef);
        component.cdr.detectChanges = () => { };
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
        let result: any;
        let pageService: PageComponentActionsService;
        let pageComponentActions: Array<PageComponentActions>;
        let isTargetingCheck: boolean;

        beforeEach(() => {
            pageService = TestBed.inject(PageComponentActionsService);
            result = {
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
                targetingJSON: {}
            };
            pageComponentActions = [{ id: 1, name: 'linearLineItemDisableTargeting', created_date: '', modified_date: '' }];
        });

        it ('should set all proper variables', () => {
            spyOn(pageService, 'getPageComponentActions').and.returnValue(of(pageComponentActions));
            isTargetingCheck = true;
        });

        it ('should set all proper variables', () => {
            result['lineitem_type'] = 'digital';
            spyOn(pageService, 'getPageComponentActions').and.returnValue(of(pageComponentActions));
            isTargetingCheck = true;
        });

        it ('should set all proper variables', () => {
            result['lineitem_type'] = 'linear';
            spyOn(pageService, 'getPageComponentActions').and.returnValue(of(pageComponentActions));
            isTargetingCheck = false;
        });

        it ('should set all proper variables', () => {
            spyOn(pageService, 'getPageComponentActions').and.returnValue(throwError(() => new Error('some')));
            isTargetingCheck = false;
        });

        afterEach(fakeAsync(() => {
            component.getBaseData(result);
            tick(300);
            expect(component.isTargeting).toBe(isTargetingCheck);
            expect(component.data).toBe(result);
            expect(component.loaded).toBe(true);
            expect(component.targetingData).toBe(result.targetingJSON);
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
