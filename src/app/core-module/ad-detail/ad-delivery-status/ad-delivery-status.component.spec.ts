import { TestBed } from '@angular/core/testing';

import { AdDeliveryStatusComponent } from './ad-delivery-status.component';

describe('AdDeliveryStatusComponent', () => {
  let component: AdDeliveryStatusComponent;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AdDeliveryStatusComponent
      ]
    });
    component = TestBed.inject(AdDeliveryStatusComponent);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
