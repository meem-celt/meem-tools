import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueProgressChartComponent } from './revenue-progress-chart.component';

describe('RevenueProgressChartComponent', () => {
  let component: RevenueProgressChartComponent;
  let fixture: ComponentFixture<RevenueProgressChartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueProgressChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueProgressChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
