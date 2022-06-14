import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ProgrammaticLineChartComponent } from './programmatic-line-chart.component';

describe('ProgrammaticLineChartComponent', () => {
  let component: ProgrammaticLineChartComponent;
  let fixture: ComponentFixture<ProgrammaticLineChartComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ProgrammaticLineChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgrammaticLineChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
