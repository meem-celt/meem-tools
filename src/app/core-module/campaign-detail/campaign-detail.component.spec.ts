/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { CampaignDetailComponent } from './campaign-detail.component';

describe('CampaignDetailComponent', () => {
    let component: CampaignDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                CampaignDetailComponent,
                DataShareService,
                BreadcrumbService
            ]
        });
        component = TestBed.inject(CampaignDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.CAMPAIGN_DETAIL);
        });
    });

    describe('getBaseData', () => {
        it ('should set all proper variables', fakeAsync(() => {
            const result = {
                current_user_permission: 'some',
                name: 'some',
                deal: {
                    advertiser: {
                        name: 'some'
                    },
                    brand: {
                        name: 'some'
                    }
                },
                widget_data: 'some',
                campaignOptions: []
            };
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
