import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MultiSelectCheckboxDropdownTogglableComponent } from './multi-select-checkbox-dropdown-togglable.component';

describe('MultiSelectCheckboxDropdownTogglableComponent', () => {
  let component: MultiSelectCheckboxDropdownTogglableComponent;
  let fixture: ComponentFixture<MultiSelectCheckboxDropdownTogglableComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiSelectCheckboxDropdownTogglableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiSelectCheckboxDropdownTogglableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
