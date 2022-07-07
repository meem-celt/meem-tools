import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { FinancialYearPickerComponent } from './financial-year-picker.component';

describe('FinancialYearPickerComponent', () => {
  let component: FinancialYearPickerComponent;
  let fixture: ComponentFixture<FinancialYearPickerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FinancialYearPickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinancialYearPickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
