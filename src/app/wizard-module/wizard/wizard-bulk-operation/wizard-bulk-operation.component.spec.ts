import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WizardBulkOperationComponent } from './wizard-bulk-operation.component';

describe('WizardBulkOperationComponent', () => {
  let component: WizardBulkOperationComponent;
  let fixture: ComponentFixture<WizardBulkOperationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WizardBulkOperationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WizardBulkOperationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
