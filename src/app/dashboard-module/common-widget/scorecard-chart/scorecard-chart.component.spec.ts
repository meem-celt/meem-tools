import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ScorecardChartComponent } from './scorecard-chart.component';

describe('ScorecardChartComponent', () => {
  let component: ScorecardChartComponent;
  let fixture: ComponentFixture<ScorecardChartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ScorecardChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ScorecardChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
