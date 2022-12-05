import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdDeliveryStatusComponent } from './ad-delivery-status.component';

describe('AdDeliveryStatusComponent', () => {
  let component: AdDeliveryStatusComponent;
  let fixture: ComponentFixture<AdDeliveryStatusComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdDeliveryStatusComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdDeliveryStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
