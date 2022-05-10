import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WizardRateDetailsComponent } from './wizard-rate-details.component';

describe('WizardRateDetailsComponent', () => {
  let component: WizardRateDetailsComponent;
  let fixture: ComponentFixture<WizardRateDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WizardRateDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WizardRateDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
