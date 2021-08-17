import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ApprovalButtonComponent } from './approval-button.component';

describe('ApprovalButtonComponent', () => {
  let component: ApprovalButtonComponent;
  let fixture: ComponentFixture<ApprovalButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ApprovalButtonComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ApprovalButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
