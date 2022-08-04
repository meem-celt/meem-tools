/* Testing Modules */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BsModalService } from 'ngx-bootstrap/modal';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { LeadDetailComponent } from './lead-detail.component';

describe('LeadComponent', () => {
    let component: LeadDetailComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                LeadDetailComponent,
                DataShareService,
                BsModalService,
                BreadcrumbService
            ]
        })
        component = TestBed.inject(LeadDetailComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    })

    describe('ngOnInit', () => {
        it ('should set all variables correctly', () => {
            component.ngOnInit();
            expect(component.page).toBe(DatatableConfig.LEAD_DETAILS);
        })
    })

    describe('getBaseData', () => {
        it('should set all proper variables', () => {
            const result = {
                current_user_permission: 'some'
            };
            component.getBaseData(result);
            expect(component.data).toBe(result);
            expect(component.loaded).toBe(true);
        })
    })
})