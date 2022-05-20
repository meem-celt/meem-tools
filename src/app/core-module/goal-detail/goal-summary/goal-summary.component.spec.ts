import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { GoalSummaryComponent } from './goal-summary.component';

describe('GoalSummaryComponent', () => {
  let component: GoalSummaryComponent;
  let fixture: ComponentFixture<GoalSummaryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GoalSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoalSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
