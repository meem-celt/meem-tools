import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueReconciledComponent } from './revenue-reconciled.component';

describe('RevenueReconciledComponent', () => {
  let component: RevenueReconciledComponent;
  let fixture: ComponentFixture<RevenueReconciledComponent>;

  beforeEach(async(() => {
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
