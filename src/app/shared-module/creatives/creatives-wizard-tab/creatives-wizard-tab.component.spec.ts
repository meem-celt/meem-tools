import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreativesWizardTabComponent } from './creatives-wizard-tab.component';

describe('CreativesWizardTabComponent', () => {
  let component: CreativesWizardTabComponent;
  let fixture: ComponentFixture<CreativesWizardTabComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesWizardTabComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesWizardTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
