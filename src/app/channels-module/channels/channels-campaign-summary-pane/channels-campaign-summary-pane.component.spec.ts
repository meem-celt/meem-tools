import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChannelsCampaignSummaryPaneComponent } from './channels-campaign-summary-pane.component';

describe('ChannelsCampaignSummaryPaneComponent', () => {
  let component: ChannelsCampaignSummaryPaneComponent;
  let fixture: ComponentFixture<ChannelsCampaignSummaryPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChannelsCampaignSummaryPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChannelsCampaignSummaryPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
