/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ClientNameConventionService } from '../_services/clientNameConvention.service';
import { HttpClientService } from '../_services/http-client.service';
import { CacheService } from '../_services/cache.service';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { PrefrencesService } from '../_services/preferences.service';
import { UtilsService } from '../_services/utils.service';
import { ApiService } from '../_services/api.service';
import { UserService } from '../_services/user.service';
import { AppConfig } from '../app.config';
import { FormatTimePipe } from '../_pipes/formatTime/format-time.pipe';

import { DashboardNewComponent } from './dashboard-new.component';
import { PageNotFoundComponent } from '../systems-module/page-not-found/page-not-found.component';

describe('DashboardNewComponent', () => {
    let component: DashboardNewComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule.withRoutes(
                    [{path: 'systems/pageNotFound', component: PageNotFoundComponent}]
                ),
                ReactiveFormsModule
            ],
            providers: [
                DashboardNewComponent,
                DataShareService,
                BreadcrumbService,
                ClientNameConventionService,
                HttpClientService,
                CacheService,
                PageComponentActionsService,
                PrefrencesService,
                UserService,
                AppConfig,
                FormatTimePipe,
                ChangeDetectorRef
            ]
        });
        component = TestBed.inject(DashboardNewComponent);
        component.cdr = TestBed.inject(ChangeDetectorRef);
        component.cdr.detectChanges = () => { };
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        let datashare: DataShareService;
        let route: ActivatedRoute;
        let breadcrumb: BreadcrumbService;
        let userService: UserService;
        let router: Router;
        let datashareSpy;
        let breadcrumbSpy;
        let routerSpy;

        beforeEach(() => {
            datashare = TestBed.inject(DataShareService);
            route = TestBed.inject(ActivatedRoute);
            breadcrumb = TestBed.inject(BreadcrumbService);
            userService = TestBed.inject(UserService);
            router = TestBed.inject(Router);
        });

        it ('should set all variables correctly', () => {
            datashareSpy = spyOn(datashare, 'getGlobalFilter').and.returnValue(of({
                DayRange: 'DayRange',
                test: null
            }));
            routerSpy = spyOn(router, 'navigateByUrl');
            component.ngOnInit();
            expect(component.globalFilter).toEqual({ DayRange: 'DayRange' });
            expect(component.apply).toBe(false);
            expect(routerSpy).toHaveBeenCalledWith('systems/pageNotFound');
        });

        it ('should set all variables correctly', () => {
            datashareSpy = spyOn(datashare, 'getGlobalFilter').and.returnValue(of({
                DayRange: 'MonthRange',
                test: null
            }));
            routerSpy = spyOn(router, 'navigateByUrl');
            component.ngOnInit();
            expect(component.globalFilter).toEqual({ DayRange: 'MonthRange' });
            expect(component.apply).toBe(false);
            expect(routerSpy).toHaveBeenCalledWith('systems/pageNotFound');
        });

        it ('should set all variables correctly', () => {
            datashareSpy = spyOn(datashare, 'getGlobalFilter').and.returnValue(of({
                DayRange: 'YearRange',
                test: null
            }));
            userService.userProfileDetails = {
                is_superuser: true
            };
            component.ngOnInit();
            expect(component.globalFilter).toEqual({ DayRange: 'YearRange' });
            expect(component.apply).toBe(true);
        });

        it ('should set all variables correctly', () => {
            route.params = of({
                id: 'Adops'
            });
            datashareSpy = spyOn(datashare, 'setStickyHeaderTitle');
            breadcrumbSpy = spyOn(breadcrumb, 'addBreadcrumb');
            const componentSpy = spyOn(component, 'getDashboard');
            component.ngOnInit();
            expect(component.globalFilter).toBe(null);
            expect(datashareSpy).toHaveBeenCalled();
            expect(breadcrumbSpy).toHaveBeenCalled();
            expect(componentSpy).toHaveBeenCalledWith('Adops');
            expect(component.apply).toBe(false);
        });
    });

    describe('handleExpandDashboardGraph', () => {
        beforeEach(() => {
            component.serializedData = [
                {
                    "card": "Delivered Revenue Scorecard",
                    "width": 1,
                    "height": 1,
                    "x_axis": 0,
                    "y_axis": 0
                },
                {
                    "card": "Booked Revenue Scorecard",
                    "x_axis": 1,
                    "y_axis": 0
                }
            ];
        });

        it ('should set all variables correctly', fakeAsync(() => {
            component.expanded = false;
            component.handleExpandDashboardGraph(0);
            expect(component.newSerializedData).toEqual([
                {
                    "card": "Delivered Revenue Scorecard",
                    "width": 1,
                    "height": 1,
                    "x_axis": 0,
                    "y_axis": 0,
                    "expanded": true
                }
            ]);
            expect(component.dashboard).toEqual([
                {
                    "cols": 4,
                    "rows": 4,
                    "x": 0,
                    "y": 0
                }
            ]);
            expect(component.expanded).toBe(true);
            tick(50);
        }));

        it ('should set all variables correctly', fakeAsync(() => {
            component.expanded = true;
            component.handleExpandDashboardGraph(0);
            expect(component.newSerializedData).toEqual([
                {
                    "card": "Delivered Revenue Scorecard",
                    "width": 1,
                    "height": 1,
                    "x_axis": 0,
                    "y_axis": 0
                },
                {
                    "card": "Booked Revenue Scorecard",
                    "x_axis": 1,
                    "y_axis": 0
                }
            ]);
            expect(component.dashboard).toEqual([
                {
                    "cols": 1,
                    "rows": 1,
                    "x": 0,
                    "y": 0
                },
                {
                    "cols": 1,
                    "rows": 1,
                    "x": 1,
                    "y": 0
                }
            ]);
            expect(component.expanded).toBe(false);
            tick(50);
        }));
    });

    describe('getDashboard', () => {
        let service: ApiService;
        let router: Router;
        let routerSpy;
        let response1 = [
            {
                "name": "RevenueRecon",
                "config": {
                    "hideFromDropdown": true
                }
            },
            {
                "name": "Adops",
                "config": {
                    "new": true,
                    "cards": [
                        {
                            "card": "Delivered Revenue Scorecard",
                            "width": 1,
                            "height": 1,
                            "x_axis": 0,
                            "y_axis": 0
                        },
                        {
                            "card": "Booked Revenue Scorecard",
                            "x_axis": 1,
                            "y_axis": 0
                        },
                        {
                            "x_axis": 1,
                            "y_axis": 0
                        }
                    ],
                    "order": 3
                }
            }
        ];
        let response2 = [
            {
                "name": "Delivered Revenue Scorecard",
                "type": "Card",
                "config": {}
            },
            {
                "name": "Booked Revenue Scorecard",
                "type": "Card",
                "config": {}
            }
        ];
        let expectValue = [
            {
                "card": "Delivered Revenue Scorecard",
                "width": 1,
                "height": 1,
                "x_axis": 0,
                "y_axis": 0
            },
            {
                "card": "Booked Revenue Scorecard",
                "x_axis": 1,
                "y_axis": 0
            }
        ];

        beforeEach(() => {
            service = TestBed.inject(ApiService);
            router = TestBed.inject(Router);
            routerSpy = spyOn(router, 'navigateByUrl');
        });

        it ('should set all variables correctly', () => {
            spyOn(service, 'getConfiguration').and.returnValues(of(response1), of(response2));
            component.getDashboard('Adops');
            expect(component.serializedData).toEqual(expectValue);
            expect(component.newSerializedData).toEqual(expectValue);
            expect(component.dashboard).toEqual([
                {
                    "cols": 1,
                    "rows": 1,
                    "x": 0,
                    "y": 0
                },
                {
                    "cols": 1,
                    "rows": 1,
                    "x": 1,
                    "y": 0
                }
            ]);
        });

        it ('should set all variables correctly', () => {
            spyOn(service, 'getConfiguration').and.returnValue(of([]));
            component.getDashboard('Adops');
            expect(routerSpy).toHaveBeenCalledWith('systems/pageNotFound');
        });

        it ('should set all variables correctly', () => {
            spyOn(service, 'getConfiguration').and.returnValue(throwError(() => of()));
            component.getDashboard('Adops');
            expect(routerSpy).toHaveBeenCalledWith('systems/pageNotFound');
        });
    });

    describe('applyDashboard', () => {
        let utilService: UtilsService;
        let utilServiceSpy;

        beforeEach(() => {
            utilService = TestBed.inject(UtilsService);
        });

        it ('should set all variables correctly', () => {
            component.config = '{}';
            component.applyDashboard();
            expect(component.apiData).toEqual({});
            expect(component.serializedData).toEqual([{ x_axis: 0, y_axis: 0 }]);
            expect(component.newSerializedData).toEqual([{ x_axis: 0, y_axis: 0 }]);
        });
        
        it ('should set all variables correctly', () => {
            component.config = '[{"x_axis": 0, "y_axis": 0}]';
            component.applyDashboard();
            expect(component.apiData).toEqual([{ x_axis: 0, y_axis: 0 }]);
            expect(component.serializedData).toEqual([{ x_axis: 0, y_axis: 0 }]);
            expect(component.newSerializedData).toEqual([{ x_axis: 0, y_axis: 0 }]);
        });

        it ('should set all variables correctly', () => {
            utilServiceSpy = spyOn(utilService, 'setToast');
            component.config = 'asf{saf';
            component.applyDashboard();
            expect(utilServiceSpy).toHaveBeenCalledWith('Invalid JSON');
        });
    });

    describe('ngOnDestroy', () => {
        it ('should call ngOnDestroy', () => {
            component.ngOnInit();
            const subscriptionSpy1 = spyOn(component.globalFilterSubscription, 'unsubscribe');
            const subscriptionSpy2 = spyOn(component.routeSubscription, 'unsubscribe');
            component.ngOnDestroy();
            expect(subscriptionSpy1).toHaveBeenCalled();
            expect(subscriptionSpy2).toHaveBeenCalled();
        });
    });
});
