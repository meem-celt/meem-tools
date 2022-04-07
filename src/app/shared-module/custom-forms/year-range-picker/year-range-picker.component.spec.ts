import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { YearRangePickerComponent } from './year-range-picker.component';

describe('YearRangePickerComponent', () => {
  let component: YearRangePickerComponent;
  let fixture: ComponentFixture<YearRangePickerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ YearRangePickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(YearRangePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
