import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalPaneComponent } from './goal-pane.component';

describe('GoalPaneComponent', () => {
  let component: GoalPaneComponent;
  let fixture: ComponentFixture<GoalPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GoalPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoalPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
