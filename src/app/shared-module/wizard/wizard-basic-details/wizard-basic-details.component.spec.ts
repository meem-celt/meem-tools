import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WizardBasicDetailsComponent } from './wizard-basic-details.component';

describe('WizardBasicDetailsComponent', () => {
  let component: WizardBasicDetailsComponent;
  let fixture: ComponentFixture<WizardBasicDetailsComponent>;

  beforeEach(async(() => {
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
