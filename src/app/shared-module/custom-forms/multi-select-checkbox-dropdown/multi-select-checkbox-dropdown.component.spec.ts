import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectCheckboxDropdownComponent } from './multi-select-checkbox-dropdown.component';

describe('MultiSelectCheckboxDropdownComponent', () => {
  let component: MultiSelectCheckboxDropdownComponent;
  let fixture: ComponentFixture<MultiSelectCheckboxDropdownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiSelectCheckboxDropdownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiSelectCheckboxDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
