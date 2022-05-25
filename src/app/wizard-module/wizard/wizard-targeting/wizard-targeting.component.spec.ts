import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WizardTargetingComponent } from './wizard-targeting.component';

describe('WizardTargetingComponent', () => {
  let component: WizardTargetingComponent;
  let fixture: ComponentFixture<WizardTargetingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WizardTargetingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WizardTargetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
