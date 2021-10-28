import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalListingComponent } from './goal-listing.component';

describe('GoalListingComponent', () => {
  let component: GoalListingComponent;
  let fixture: ComponentFixture<GoalListingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GoalListingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoalListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
