/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';

/* Services */
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

import { DetailPageComponent } from './detail-page.component';

describe('DetailPageComponent', () => {
    let component: DetailPageComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                ReactiveFormsModule
            ],
            providers: [
                DetailPageComponent,
                DataShareService,
                BreadcrumbService
            ]
        });
        component = TestBed.inject(DetailPageComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    // describe('ngOnInit', () => {
    //     it ('should set all variables correctly', () => {
    //         component.ngOnInit();
    //         expect(component.page).toBe(DatatableConfig.CAMPAIGN_DETAIL);
    //     });
    // });

    describe('onExpandMetadata', () => {
        it ('should set onExpandMetadata true', () => {
            component.onExpandMetadata(true);
            expect(component.expandMetaData).toBe(true);
        });

        it ('should set onExpandMetadata false', () => {
            component.onExpandMetadata(false);
            expect(component.expandMetaData).toBe(false);
        });
    });

    describe('onExpandWidget', () => {
        it ('should set onExpandWidget true', () => {
            component.onExpandWidget(true);
            expect(component.expandWidget).toBe(true);
        });

        it ('should set onExpandWidget false', () => {
            component.onExpandWidget(false);
            expect(component.expandWidget).toBe(false);
        });
    });

    describe('toggleView', () => {
        it ('should set toggleView true', () => {
            component.toggleView(true);
            expect(component.expandTableView).toBe(true);
        });

        it ('should set toggleView false', () => {
            component.toggleView(false);
            expect(component.expandTableView).toBe(false);
        });
    });

    describe('valueChangeDetect', () => {
        it ('should set valueChangeDetect value', () => {
            const data = {
                targetingJSON: {}
            };
            component.valueChangeDetect(data);
            expect(component.targetingData).toBe(data.targetingJSON);
        });
    });
});
