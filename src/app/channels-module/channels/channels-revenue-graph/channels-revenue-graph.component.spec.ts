import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChannelsRevenueGraphComponent } from './channels-revenue-graph.component';

describe('ChannelsRevenueGraphComponent', () => {
  let component: ChannelsRevenueGraphComponent;
  let fixture: ComponentFixture<ChannelsRevenueGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChannelsRevenueGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChannelsRevenueGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
