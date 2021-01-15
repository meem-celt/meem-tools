import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TimepickerSingleAppendComponent } from './timepicker-single-append.component';

describe('TimepickerSingleAppendComponent', () => {
  let component: TimepickerSingleAppendComponent;
  let fixture: ComponentFixture<TimepickerSingleAppendComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TimepickerSingleAppendComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TimepickerSingleAppendComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
