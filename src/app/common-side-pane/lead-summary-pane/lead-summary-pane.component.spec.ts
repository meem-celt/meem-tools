import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LeadSummaryPaneComponent } from './lead-summary-pane.component';

describe('LeadSummaryPaneComponent', () => {
  let component: LeadSummaryPaneComponent;
  let fixture: ComponentFixture<LeadSummaryPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LeadSummaryPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LeadSummaryPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
