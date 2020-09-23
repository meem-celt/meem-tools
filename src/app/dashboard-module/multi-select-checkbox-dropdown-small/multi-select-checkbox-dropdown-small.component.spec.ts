import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectCheckboxDropdownSmallComponent } from './multi-select-checkbox-dropdown-small.component';

describe('MultiSelectCheckboxDropdownSmallComponent', () => {
  let component: MultiSelectCheckboxDropdownSmallComponent;
  let fixture: ComponentFixture<MultiSelectCheckboxDropdownSmallComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiSelectCheckboxDropdownSmallComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiSelectCheckboxDropdownSmallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
