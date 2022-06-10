import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DateRangePickerWithTimepickerComponent } from './date-range-picker-with-timepicker.component';

describe('DateRangePickerWithTimepickerComponent', () => {
  let component: DateRangePickerWithTimepickerComponent;
  let fixture: ComponentFixture<DateRangePickerWithTimepickerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DateRangePickerWithTimepickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DateRangePickerWithTimepickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
