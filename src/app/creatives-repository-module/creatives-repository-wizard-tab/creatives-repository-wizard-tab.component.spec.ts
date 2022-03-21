import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreativesRepositoryWizardTabComponent } from './creatives-repository-wizard-tab.component';

describe('CreativesRepositoryWizardTabComponent', () => {
  let component: CreativesRepositoryWizardTabComponent;
  let fixture: ComponentFixture<CreativesRepositoryWizardTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreativesRepositoryWizardTabComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreativesRepositoryWizardTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
