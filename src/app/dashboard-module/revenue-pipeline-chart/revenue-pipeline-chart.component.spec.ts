import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenuePipelineChartComponent } from './revenue-pipeline-chart.component';

describe('RevenuePipelineChartComponent', () => {
  let component: RevenuePipelineChartComponent;
  let fixture: ComponentFixture<RevenuePipelineChartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenuePipelineChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenuePipelineChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
