import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LineItemTargetingSummaryComponent } from './line-item-targeting-summary.component';

describe('LineItemTargetingSummaryComponent', () => {
  let component: LineItemTargetingSummaryComponent;
  let fixture: ComponentFixture<LineItemTargetingSummaryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LineItemTargetingSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LineItemTargetingSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
