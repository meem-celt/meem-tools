import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueFiltersComponent } from './revenue-filters.component';

describe('RevenueFiltersComponent', () => {
  let component: RevenueFiltersComponent;
  let fixture: ComponentFixture<RevenueFiltersComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueFiltersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
