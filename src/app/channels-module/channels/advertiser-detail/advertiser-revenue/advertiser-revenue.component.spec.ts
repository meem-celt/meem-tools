import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvertiserRevenueComponent } from './advertiser-revenue.component';

describe('AdvertiserRevenueComponent', () => {
  let component: AdvertiserRevenueComponent;
  let fixture: ComponentFixture<AdvertiserRevenueComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdvertiserRevenueComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvertiserRevenueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
