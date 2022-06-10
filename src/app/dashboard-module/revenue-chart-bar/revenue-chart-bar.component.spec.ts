import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueChartBarComponent } from './revenue-chart-bar.component';

describe('RevenueChartBarComponent', () => {
  let component: RevenueChartBarComponent;
  let fixture: ComponentFixture<RevenueChartBarComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueChartBarComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueChartBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
