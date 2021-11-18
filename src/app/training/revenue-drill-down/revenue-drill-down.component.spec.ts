import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueDrillDownComponent } from './revenue-drill-down.component';

describe('RevenueDrillDownComponent', () => {
  let component: RevenueDrillDownComponent;
  let fixture: ComponentFixture<RevenueDrillDownComponent>;

  beforeEach(async(() => {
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
