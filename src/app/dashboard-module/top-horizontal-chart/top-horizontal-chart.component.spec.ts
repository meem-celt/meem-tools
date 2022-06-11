import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TopHorizontalChartComponent } from './top-horizontal-chart.component';

describe('TopHorizontalChartComponent', () => {
  let component: TopHorizontalChartComponent;
  let fixture: ComponentFixture<TopHorizontalChartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TopHorizontalChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TopHorizontalChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
