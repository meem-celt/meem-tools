import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { PercentageCalculatorComponent } from './percentage-calculator.component';

describe('PercentageCalculatorComponent', () => {
  let component: PercentageCalculatorComponent;
  let fixture: ComponentFixture<PercentageCalculatorComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ PercentageCalculatorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PercentageCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
