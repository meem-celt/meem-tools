import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TypeheadDropdownComponent } from './typehead-dropdown.component';

describe('TypeheadDropdownComponent', () => {
  let component: TypeheadDropdownComponent;
  let fixture: ComponentFixture<TypeheadDropdownComponent>;

  beforeEach(waitForAsync(() => {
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
