import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueReconcilationPaneComponent } from './revenue-reconcilation-pane.component';

describe('RevenueReconcilationPaneComponent', () => {
  let component: RevenueReconcilationPaneComponent;
  let fixture: ComponentFixture<RevenueReconcilationPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconcilationPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconcilationPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
