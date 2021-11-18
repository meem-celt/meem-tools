import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueReconciliationComponent } from './revenue-reconciliation.component';

describe('RevenueReconciliationComponent', () => {
  let component: RevenueReconciliationComponent;
  let fixture: ComponentFixture<RevenueReconciliationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconciliationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconciliationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
