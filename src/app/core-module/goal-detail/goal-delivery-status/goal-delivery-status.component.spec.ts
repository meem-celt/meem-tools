import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalDeliveryStatusComponent } from './goal-delivery-status.component';

describe('GoalDeliveryStatusComponent', () => {
  let component: GoalDeliveryStatusComponent;
  let fixture: ComponentFixture<GoalDeliveryStatusComponent>;

  beforeEach(async(() => {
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
