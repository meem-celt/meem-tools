import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueDailyComponent } from './revenue-daily.component';

describe('RevenueDailyComponent', () => {
  let component: RevenueDailyComponent;
  let fixture: ComponentFixture<RevenueDailyComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueDailyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueDailyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
