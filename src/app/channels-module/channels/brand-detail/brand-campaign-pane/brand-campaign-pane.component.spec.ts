import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BrandCampaignPaneComponent } from './brand-campaign-pane.component';

describe('BrandCampaignPaneComponent', () => {
  let component: BrandCampaignPaneComponent;
  let fixture: ComponentFixture<BrandCampaignPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BrandCampaignPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BrandCampaignPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
