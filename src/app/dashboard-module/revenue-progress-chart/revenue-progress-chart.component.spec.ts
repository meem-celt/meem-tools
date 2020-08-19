import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueProgressChartComponent } from './revenue-progress-chart.component';

describe('RevenueProgressChartComponent', () => {
  let component: RevenueProgressChartComponent;
  let fixture: ComponentFixture<RevenueProgressChartComponent>;

  beforeEach(async(() => {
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
