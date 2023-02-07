/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { lastValueFrom, of } from 'rxjs';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { HttpClientService } from 'src/app/_services/http-client.service';
import { CacheService } from 'src/app/_services/cache.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { FormatTimePipe } from 'src/app/_pipes/formatTime/format-time.pipe';
import { AppConfig } from 'src/app/app.config';

import { GoalDetailComponent } from './goal-detail.component';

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
                ClientNameConventionService,
                PrefrencesService,
                UtilsService,
                FormatTimePipe,
                AppConfig,
                ChangeDetectorRef
            ]
        });
        component = TestBed.inject(GoalDetailComponent);
        component.cdr = TestBed.inject(ChangeDetectorRef);
        component.cdr.detectChanges = () => { };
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
        let utilsService: UtilsService;
        let servers: Array<string>;
        let isTargetingCheck: boolean;

        beforeEach(() => {
            utilsService = TestBed.inject(UtilsService);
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
            servers = ['fixed'];
        });

        it ('should set all proper variables', () => {
            spyOn(utilsService, 'getNoTargetingServers').and.returnValue(lastValueFrom(of(servers)));
            isTargetingCheck = true;
        });

        it ('should set all proper variables', () => {
            result['server'] = {
                name: 'some'
            };
            spyOn(utilsService, 'getNoTargetingServers').and.returnValue(lastValueFrom(of(servers)));
            isTargetingCheck = true;
        });

        it ('should set all proper variables', () => {
            result['server'] = {
                name: 'fixed'
            };
            spyOn(utilsService, 'getNoTargetingServers').and.returnValue(lastValueFrom(of(servers)));
            isTargetingCheck = false;
        });

        afterEach(fakeAsync(() => {
            component.getBaseData(result);
            tick(300);
            expect(component.isTargeting).toBe(!servers.includes(result?.server?.name));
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
