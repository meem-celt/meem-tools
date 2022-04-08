import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { WizardMainComponent } from './wizard-main.component';

describe('WizardMainComponent', () => {
  let component: WizardMainComponent;
  let fixture: ComponentFixture<WizardMainComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ WizardMainComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WizardMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
