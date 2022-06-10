import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LeadLIPaneComponent } from './lead-li-pane.component';

describe('LeadLIPaneComponent', () => {
  let component: LeadLIPaneComponent;
  let fixture: ComponentFixture<LeadLIPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LeadLIPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LeadLIPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
