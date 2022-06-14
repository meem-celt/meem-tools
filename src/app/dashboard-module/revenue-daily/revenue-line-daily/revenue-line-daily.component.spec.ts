import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueLineDailyComponent } from './revenue-line-daily.component';

describe('RevenueLineDailyComponent', () => {
  let component: RevenueLineDailyComponent;
  let fixture: ComponentFixture<RevenueLineDailyComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueLineDailyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueLineDailyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
