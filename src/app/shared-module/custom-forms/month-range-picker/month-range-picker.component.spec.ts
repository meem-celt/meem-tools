import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MonthRangePickerComponent } from './month-range-picker.component';

describe('MonthRangePickerComponent', () => {
  let component: MonthRangePickerComponent;
  let fixture: ComponentFixture<MonthRangePickerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MonthRangePickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MonthRangePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
