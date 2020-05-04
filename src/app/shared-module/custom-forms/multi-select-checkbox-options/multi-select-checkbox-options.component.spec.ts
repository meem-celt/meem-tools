import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectCheckboxOptionsComponent } from './multi-select-checkbox-options.component';

describe('MultiSelectCheckboxOptionsComponent', () => {
  let component: MultiSelectCheckboxOptionsComponent;
  let fixture: ComponentFixture<MultiSelectCheckboxOptionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiSelectCheckboxOptionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiSelectCheckboxOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
