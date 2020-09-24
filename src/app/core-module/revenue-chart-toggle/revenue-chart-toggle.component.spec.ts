import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueChartToggleComponent } from './revenue-chart-toggle.component';

describe('RevenueChartToggleComponent', () => {
  let component: RevenueChartToggleComponent;
  let fixture: ComponentFixture<RevenueChartToggleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueChartToggleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueChartToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
