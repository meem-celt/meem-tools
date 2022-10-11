/* Testing Modules */
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { ProposalLineItemDetailComponent } from './proposal-line-item-detail.component';

describe('ProposalLineItemDetailComponent', () => {
    let component: ProposalLineItemDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                ProposalLineItemDetailComponent,
                DataShareService,
                BreadcrumbService
            ]
        });
        component = TestBed.inject(ProposalLineItemDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.PROPOSAL_LINE_ITEM_DETAIL);
            expect(component.preset).toBe('proposalLineItemTargetingPreset');
        });
    });

    describe('getBaseData', () => {
        it ('should set all proper variables', fakeAsync(() => {
            const result = {
                current_user_permission: 'some',
                name: 'some',
                proposal: {
                    lead: {
                        advertiser: {
                            name: 'some'
                        },
                        brand: {
                            name: 'some'
                        }
                    }
                },
                widget_data: 'some',
                server: {
                    name: 'some'
                },
                targetingJSON: {
                    raw_response: {}
                }
            };
            component.getBaseData(result);
            expect(component.data).toBe(result);
            expect(component.loaded).toBe(true);
            expect(component.adServer).toBe(result.server.name);
            expect(component.targetingData).toBe(result.targetingJSON.raw_response);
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
