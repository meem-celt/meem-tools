import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateButtonFormFieldComponent } from './create-button-form-field.component';

describe('CreateButtonFormFieldComponent', () => {
  let component: CreateButtonFormFieldComponent;
  let fixture: ComponentFixture<CreateButtonFormFieldComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateButtonFormFieldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateButtonFormFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
