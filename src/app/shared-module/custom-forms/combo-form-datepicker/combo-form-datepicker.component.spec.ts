import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ComboFormDatepickerComponent } from './combo-form-datepicker.component';

describe('ComboFormDatepickerComponent', () => {
  let component: ComboFormDatepickerComponent;
  let fixture: ComponentFixture<ComboFormDatepickerComponent>;

  beforeEach(async(() => {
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
