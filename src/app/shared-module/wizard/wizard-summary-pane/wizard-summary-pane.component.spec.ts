import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { WizardSummaryPaneComponent } from './wizard-summary-pane.component';

describe('WizardSummaryPaneComponent', () => {
  let component: WizardSummaryPaneComponent;
  let fixture: ComponentFixture<WizardSummaryPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ WizardSummaryPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WizardSummaryPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
