import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChannelsRevenueComponent } from './channels-revenue.component';

describe('ChannelsRevenueComponent', () => {
  let component: ChannelsRevenueComponent;
  let fixture: ComponentFixture<ChannelsRevenueComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChannelsRevenueComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChannelsRevenueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
