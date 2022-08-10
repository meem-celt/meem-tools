/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { CreativeDetailComponent } from './creative-detail.component';

describe('CreativeDetailComponent', () => {
    let component: CreativeDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                CreativeDetailComponent,
                DataShareService,
                BreadcrumbService
            ]
        });
        component = TestBed.inject(CreativeDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.CREATIVES_REPOSITORY_DETAIL);
        });
    });

    describe('getBaseData', () => {
        let result:any;

        it ('should set all proper variables image', () => {
            result = {
                type: {
                    key: 'image'
                },
                name: 'some',
                current_user_permission: 'some',
                file: {
                    file: 'some'
                }
            };
        });

        it ('should set all proper variables other', () => {
            result = {
                type: {
                    key: 'some'
                },
                name: 'some',
                current_user_permission: 'some',
                file: {
                    file: 'some'
                }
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
