import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DayPartSelectDaysComponent } from './day-part-select-days.component';

describe('DayPartSelectDaysComponent', () => {
  let component: DayPartSelectDaysComponent;
  let fixture: ComponentFixture<DayPartSelectDaysComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DayPartSelectDaysComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DayPartSelectDaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
