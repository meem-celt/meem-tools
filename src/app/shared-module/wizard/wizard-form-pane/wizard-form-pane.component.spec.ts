import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { WizardFormPaneComponent } from './wizard-form-pane.component';

describe('WizardFormPaneComponent', () => {
  let component: WizardFormPaneComponent;
  let fixture: ComponentFixture<WizardFormPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ WizardFormPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WizardFormPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
