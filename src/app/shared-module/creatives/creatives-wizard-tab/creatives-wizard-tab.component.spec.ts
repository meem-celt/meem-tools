import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesWizardTabComponent } from './creatives-wizard-tab.component';

describe('CreativesWizardTabComponent', () => {
  let component: CreativesWizardTabComponent;
  let fixture: ComponentFixture<CreativesWizardTabComponent>;

  beforeEach(async(() => {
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
