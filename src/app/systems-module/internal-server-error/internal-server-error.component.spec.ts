/* Testing Modules */
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

/* Services */
import { PageNotFoundComponent } from './page-not-found.component';

describe('PageNotFoundComponent', () => {
    let component: PageNotFoundComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                RouterTestingModule
            ],
            providers: [
                PageNotFoundComponent
            ]
        });
        component = TestBed.inject(PageNotFoundComponent);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
