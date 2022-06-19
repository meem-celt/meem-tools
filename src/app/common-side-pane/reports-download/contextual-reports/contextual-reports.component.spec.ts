import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContextualReportsComponent } from './contextual-reports.component';

describe('ContextualReportsComponent', () => {
  let component: ContextualReportsComponent;
  let fixture: ComponentFixture<ContextualReportsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContextualReportsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContextualReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
