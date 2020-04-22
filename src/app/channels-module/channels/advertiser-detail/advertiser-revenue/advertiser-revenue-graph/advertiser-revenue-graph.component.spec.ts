import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvertiserRevenueGraphComponent } from './advertiser-revenue-graph.component';

describe('AdvertiserRevenueGraphComponent', () => {
  let component: AdvertiserRevenueGraphComponent;
  let fixture: ComponentFixture<AdvertiserRevenueGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdvertiserRevenueGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvertiserRevenueGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
