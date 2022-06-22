import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { GlobalReportsComponent } from './global-reports.component';

describe('GlobalReportsComponent', () => {
  let component: GlobalReportsComponent;
  let fixture: ComponentFixture<GlobalReportsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GlobalReportsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GlobalReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
