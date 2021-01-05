import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TimepickerAppendComponent } from './timepicker-append.component';

describe('TimepickerAppendComponent', () => {
  let component: TimepickerAppendComponent;
  let fixture: ComponentFixture<TimepickerAppendComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TimepickerAppendComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TimepickerAppendComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
