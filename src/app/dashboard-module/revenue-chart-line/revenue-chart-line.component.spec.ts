import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueChartLineComponent } from './revenue-chart-line.component';

describe('RevenueChartLineComponent', () => {
  let component: RevenueChartLineComponent;
  let fixture: ComponentFixture<RevenueChartLineComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueChartLineComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueChartLineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
