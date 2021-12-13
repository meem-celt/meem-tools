import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueBarDailyComponent } from './revenue-bar-daily.component';

describe('RevenueBarDailyComponent', () => {
  let component: RevenueBarDailyComponent;
  let fixture: ComponentFixture<RevenueBarDailyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueBarDailyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueBarDailyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
