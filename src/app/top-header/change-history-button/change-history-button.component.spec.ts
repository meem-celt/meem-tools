import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeHistoryButtonComponent } from './change-history-button.component';

describe('ChangeHistoryButtonComponent', () => {
  let component: ChangeHistoryButtonComponent;
  let fixture: ComponentFixture<ChangeHistoryButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChangeHistoryButtonComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeHistoryButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
