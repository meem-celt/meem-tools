import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { BulkGoalCreationComponent } from './bulk-goal-creation.component';

describe('BulkGoalCreationComponent', () => {
  let component: BulkGoalCreationComponent;
  let fixture: ComponentFixture<BulkGoalCreationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ BulkGoalCreationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkGoalCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
