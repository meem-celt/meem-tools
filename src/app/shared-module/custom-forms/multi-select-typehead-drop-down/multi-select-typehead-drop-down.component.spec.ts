import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectTypeheadDropDownComponent } from './multi-select-typehead-drop-down.component';

describe('MultiSelectTypeheadDropDownComponent', () => {
  let component: MultiSelectTypeheadDropDownComponent;
  let fixture: ComponentFixture<MultiSelectTypeheadDropDownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiSelectTypeheadDropDownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiSelectTypeheadDropDownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
