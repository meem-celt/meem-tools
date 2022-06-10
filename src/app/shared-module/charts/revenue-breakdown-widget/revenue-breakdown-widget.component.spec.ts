import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RevenueBreakdownWidgetComponent } from './revenue-breakdown-widget.component';

describe('RevenueBreakdownWidgetComponent', () => {
  let component: RevenueBreakdownWidgetComponent;
  let fixture: ComponentFixture<RevenueBreakdownWidgetComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RevenueBreakdownWidgetComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RevenueBreakdownWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
