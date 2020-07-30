import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LeadGoalPaneComponent } from './lead-goal-pane.component';

describe('LeadGoalPaneComponent', () => {
  let component: LeadGoalPaneComponent;
  let fixture: ComponentFixture<LeadGoalPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LeadGoalPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LeadGoalPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
