import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LeadPaneComponent } from './lead-pane.component';

describe('LeadPaneComponent', () => {
  let component: LeadPaneComponent;
  let fixture: ComponentFixture<LeadPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LeadPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LeadPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
