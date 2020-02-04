import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeheadDropdownComponent } from './typehead-dropdown.component';

describe('TypeheadDropdownComponent', () => {
  let component: TypeheadDropdownComponent;
  let fixture: ComponentFixture<TypeheadDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TypeheadDropdownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TypeheadDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
