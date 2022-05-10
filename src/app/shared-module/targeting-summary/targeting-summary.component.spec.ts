import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetingSummaryComponent } from './targeting-summary.component';

describe('TargetingSummaryComponent', () => {
  let component: TargetingSummaryComponent;
  let fixture: ComponentFixture<TargetingSummaryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TargetingSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TargetingSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
