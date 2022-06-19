import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { MultiSelectTypeheadDropDownComponent } from './multi-select-typehead-drop-down.component';

describe('MultiSelectTypeheadDropDownComponent', () => {
  let component: MultiSelectTypeheadDropDownComponent;
  let fixture: ComponentFixture<MultiSelectTypeheadDropDownComponent>;

  beforeEach(waitForAsync(() => {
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
