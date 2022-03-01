import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrorAndWarningsComponent } from './error-and-warnings.component';

describe('ErrorAndWarningsComponent', () => {
  let component: ErrorAndWarningsComponent;
  let fixture: ComponentFixture<ErrorAndWarningsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ErrorAndWarningsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ErrorAndWarningsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
