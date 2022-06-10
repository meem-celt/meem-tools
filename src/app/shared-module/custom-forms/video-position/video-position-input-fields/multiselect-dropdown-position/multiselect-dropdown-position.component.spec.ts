import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MultiselectDropdownPositionComponent } from './multiselect-dropdown-position.component';

describe('MultiselectDropdownPositionComponent', () => {
  let component: MultiselectDropdownPositionComponent;
  let fixture: ComponentFixture<MultiselectDropdownPositionComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiselectDropdownPositionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiselectDropdownPositionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
