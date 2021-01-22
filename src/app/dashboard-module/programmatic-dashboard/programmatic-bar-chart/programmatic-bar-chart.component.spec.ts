import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgrammaticBarChartComponent } from './programmatic-bar-chart.component';

describe('ProgrammaticBarChartComponent', () => {
  let component: ProgrammaticBarChartComponent;
  let fixture: ComponentFixture<ProgrammaticBarChartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProgrammaticBarChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgrammaticBarChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
