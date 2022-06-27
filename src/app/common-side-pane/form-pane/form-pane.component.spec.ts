import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { FormPaneComponent } from './form-pane.component';

describe('FormPaneComponent', () => {
  let component: FormPaneComponent;
  let fixture: ComponentFixture<FormPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
