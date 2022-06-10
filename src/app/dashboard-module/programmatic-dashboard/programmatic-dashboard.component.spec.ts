import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ProgrammaticDashboardComponent } from './programmatic-dashboard.component';

describe('ProgrammaticDashboardComponent', () => {
  let component: ProgrammaticDashboardComponent;
  let fixture: ComponentFixture<ProgrammaticDashboardComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ProgrammaticDashboardComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProgrammaticDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
