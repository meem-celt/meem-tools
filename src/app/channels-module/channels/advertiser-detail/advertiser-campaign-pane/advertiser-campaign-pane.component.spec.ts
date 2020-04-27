import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvertiserCampaignPaneComponent } from './advertiser-campaign-pane.component';

describe('AdvertiserCampaignPaneComponent', () => {
  let component: AdvertiserCampaignPaneComponent;
  let fixture: ComponentFixture<AdvertiserCampaignPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdvertiserCampaignPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvertiserCampaignPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
