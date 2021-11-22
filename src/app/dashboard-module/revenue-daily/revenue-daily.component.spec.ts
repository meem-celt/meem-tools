import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueDailyComponent } from './revenue-daily.component';

describe('RevenueDailyComponent', () => {
  let component: RevenueDailyComponent;
  let fixture: ComponentFixture<RevenueDailyComponent>;

  beforeEach(async(() => {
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
