/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService, PageComponentActions } from 'src/app/_services/pageConfig.service';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { CacheService } from 'src/app/_services/cache.service';
import { AppConfig } from 'src/app/app.config';

import { GoalDetailComponent } from './goal-detail.component';
import { of, throwError } from 'rxjs';

describe('GoalDetailComponent', () => {
    let component: GoalDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                GoalDetailComponent,
                DataShareService,
                BreadcrumbService,
                PageComponentActionsService,
                HttpClientService,
                CacheService,
                AppConfig,
                ChangeDetectorRef
            ]
        });
        component = TestBed.inject(GoalDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe('goalTargeting');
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
                campaign: {
                    deal: {
                        advertiser: {
                            name: 'some'
                        }
                    }
                },
                brand: {
                    name: 'some'
                },
                goalOptions: [],
                widget_data: 'some',
                targetingJSON: {}
            };
            pageComponentActions = [{ id: 1, name: 'fixedGoalDisableTargeting', created_date: '', modified_date: '' }];
        });

        it ('should set all proper variables', () => {
            spyOn(pageService, 'getPageComponentActions').and.returnValue(of(pageComponentActions));
            isTargetingCheck = true;
        });

        it ('should set all proper variables', () => {
            result['server'] = {
                name: 'some'
            };
            spyOn(pageService, 'getPageComponentActions').and.returnValue(of(pageComponentActions));
            isTargetingCheck = true;
        });

        it ('should set all proper variables', () => {
            result['server'] = {
                name: 'fixed'
            };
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
            expect(component.adServer).toBe(result?.server?.name);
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
