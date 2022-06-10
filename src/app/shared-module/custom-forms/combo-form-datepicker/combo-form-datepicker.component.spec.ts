import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ComboFormDatepickerComponent } from './combo-form-datepicker.component';

describe('ComboFormDatepickerComponent', () => {
  let component: ComboFormDatepickerComponent;
  let fixture: ComponentFixture<ComboFormDatepickerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ComboFormDatepickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ComboFormDatepickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
