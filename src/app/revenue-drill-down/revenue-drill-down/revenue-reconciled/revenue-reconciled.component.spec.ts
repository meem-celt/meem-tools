import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueReconciledComponent } from './revenue-reconciled.component';

describe('RevenueReconciledComponent', () => {
  let component: RevenueReconciledComponent;
  let fixture: ComponentFixture<RevenueReconciledComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconciledComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconciledComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
