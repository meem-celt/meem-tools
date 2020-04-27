import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyCampaignPaneComponent } from './agency-campaign-pane.component';

describe('AgencyCampaignPaneComponent', () => {
  let component: AgencyCampaignPaneComponent;
  let fixture: ComponentFixture<AgencyCampaignPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AgencyCampaignPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyCampaignPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
