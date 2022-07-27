import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CampaignSummaryPaneComponent } from './campaign-summary-pane.component';

describe('CampaignSummaryPaneComponent', () => {
  let component: CampaignSummaryPaneComponent;
  let fixture: ComponentFixture<CampaignSummaryPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CampaignSummaryPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CampaignSummaryPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
