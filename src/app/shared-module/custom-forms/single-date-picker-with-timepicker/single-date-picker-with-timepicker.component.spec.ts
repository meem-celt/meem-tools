import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SingleDatePickerWithTimePickerComponent } from './single-date-picker-with-timepicker.component';

describe('SingleDatePickerWithTimePickerComponent', () => {
  let component: SingleDatePickerWithTimePickerComponent;
  let fixture: ComponentFixture<SingleDatePickerWithTimePickerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SingleDatePickerWithTimePickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleDatePickerWithTimePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
