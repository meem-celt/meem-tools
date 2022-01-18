import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BooleanCheckboxComponent } from './boolean-checkbox.component';

describe('BooleanCheckboxComponent', () => {
  let component: BooleanCheckboxComponent;
  let fixture: ComponentFixture<BooleanCheckboxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BooleanCheckboxComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BooleanCheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
