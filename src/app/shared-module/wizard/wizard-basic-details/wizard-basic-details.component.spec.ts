import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { WizardBasicDetailsComponent } from './wizard-basic-details.component';

describe('WizardBasicDetailsComponent', () => {
  let component: WizardBasicDetailsComponent;
  let fixture: ComponentFixture<WizardBasicDetailsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ WizardBasicDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WizardBasicDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
