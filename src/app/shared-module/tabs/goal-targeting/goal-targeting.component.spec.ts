import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalTargetingComponent } from './goal-targeting.component';

describe('GoalTargetingComponent', () => {
  let component: GoalTargetingComponent;
  let fixture: ComponentFixture<GoalTargetingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GoalTargetingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoalTargetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
