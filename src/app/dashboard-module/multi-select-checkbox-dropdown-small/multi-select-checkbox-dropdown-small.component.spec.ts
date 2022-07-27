import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MultiSelectCheckboxDropdownSmallComponent } from './multi-select-checkbox-dropdown-small.component';

describe('MultiSelectCheckboxDropdownSmallComponent', () => {
  let component: MultiSelectCheckboxDropdownSmallComponent;
  let fixture: ComponentFixture<MultiSelectCheckboxDropdownSmallComponent>;

  beforeEach(waitForAsync(() => {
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
