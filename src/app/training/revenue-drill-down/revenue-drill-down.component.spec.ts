import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueDrillDownComponent } from './revenue-drill-down.component';

describe('RevenueDrillDownComponent', () => {
  let component: RevenueDrillDownComponent;
  let fixture: ComponentFixture<RevenueDrillDownComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueDrillDownComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueDrillDownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
