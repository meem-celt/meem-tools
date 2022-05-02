import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiInputFieldsComponent } from './multi-input-fields.component';

describe('MultiInputFieldsComponent', () => {
  let component: MultiInputFieldsComponent;
  let fixture: ComponentFixture<MultiInputFieldsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MultiInputFieldsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiInputFieldsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
