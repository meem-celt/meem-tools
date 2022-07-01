import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DeliveryCardsComponent } from './delivery-cards.component';

describe('DeliveryCardsComponent', () => {
  let component: DeliveryCardsComponent;
  let fixture: ComponentFixture<DeliveryCardsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DeliveryCardsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeliveryCardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
