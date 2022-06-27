import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { DayPartInputFieldsComponent } from './day-part-input-fields.component';

describe('DayPartInputFieldsComponent', () => {
  let component: DayPartInputFieldsComponent;
  let fixture: ComponentFixture<DayPartInputFieldsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DayPartInputFieldsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DayPartInputFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
