import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueReconcilationEditPaneComponent } from './revenue-reconcilation-edit-pane.component';

describe('RevenueReconcilationEditPaneComponent', () => {
  let component: RevenueReconcilationEditPaneComponent;
  let fixture: ComponentFixture<RevenueReconcilationEditPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconcilationEditPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconcilationEditPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
