import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkGoalCreationComponent } from './bulk-goal-creation.component';

describe('BulkGoalCreationComponent', () => {
  let component: BulkGoalCreationComponent;
  let fixture: ComponentFixture<BulkGoalCreationComponent>;

  beforeEach(async(() => {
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
