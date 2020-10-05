import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueFiltersComponent } from './revenue-filters.component';

describe('RevenueFiltersComponent', () => {
  let component: RevenueFiltersComponent;
  let fixture: ComponentFixture<RevenueFiltersComponent>;

  beforeEach(async(() => {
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
