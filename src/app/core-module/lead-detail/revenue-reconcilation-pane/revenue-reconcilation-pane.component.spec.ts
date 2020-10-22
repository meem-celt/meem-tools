import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueReconcilationPaneComponent } from './revenue-reconcilation-pane.component';

describe('RevenueReconcilationPaneComponent', () => {
  let component: RevenueReconcilationPaneComponent;
  let fixture: ComponentFixture<RevenueReconcilationPaneComponent>;

  beforeEach(async(() => {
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
