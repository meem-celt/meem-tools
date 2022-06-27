import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { GoalDeliveryStatusComponent } from './goal-delivery-status.component';

describe('GoalDeliveryStatusComponent', () => {
  let component: GoalDeliveryStatusComponent;
  let fixture: ComponentFixture<GoalDeliveryStatusComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GoalDeliveryStatusComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoalDeliveryStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
