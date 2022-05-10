import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalNameComponent } from './goal-name.component';

describe('GoalNameComponent', () => {
  let component: GoalNameComponent;
  let fixture: ComponentFixture<GoalNameComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GoalNameComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoalNameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
