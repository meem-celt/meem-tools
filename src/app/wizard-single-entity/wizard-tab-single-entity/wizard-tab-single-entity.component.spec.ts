import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WizardTabSingleEntityComponent } from './wizard-tab-single-entity.component';

describe('WizardTabSingleEntityComponent', () => {
  let component: WizardTabSingleEntityComponent;
  let fixture: ComponentFixture<WizardTabSingleEntityComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WizardTabSingleEntityComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WizardTabSingleEntityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
