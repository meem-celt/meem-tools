/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

/* Services */
import { PermissionDeniedComponent } from './permission-denied.component';

describe('PermissionDeniedComponent', () => {
    let component: PermissionDeniedComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                RouterTestingModule
            ],
            providers: [
                PermissionDeniedComponent
            ]
        });
        component = TestBed.inject(PermissionDeniedComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
