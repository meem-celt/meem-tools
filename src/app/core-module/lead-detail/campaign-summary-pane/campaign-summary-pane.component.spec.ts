import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignSummaryPaneComponent } from './campaign-summary-pane.component';

describe('CampaignSummaryPaneComponent', () => {
  let component: CampaignSummaryPaneComponent;
  let fixture: ComponentFixture<CampaignSummaryPaneComponent>;

  beforeEach(async(() => {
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
