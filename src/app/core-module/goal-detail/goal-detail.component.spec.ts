/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActions } from 'src/app/_services/pageConfig.service';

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
                PageComponentActions,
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
        it ('should set all proper variables', () => {
            const result = {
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
                server: {
                    name: 'some'
                },
                targetingJSON: {}
            };
            component.getBaseData(result);
            expect(component.data).toBe(result);
            expect(component.loaded).toBe(true);
            expect(component.adServer).toBe(result.server.name);
            expect(component.targetingData).toBe(result.targetingJSON);
        });
    });
});
