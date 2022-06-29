import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueReconGoalLevelComponent } from './revenue-recon-goal-level.component';

describe('RevenueReconGoalLevelComponent', () => {
  let component: RevenueReconGoalLevelComponent;
  let fixture: ComponentFixture<RevenueReconGoalLevelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueReconGoalLevelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueReconGoalLevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
