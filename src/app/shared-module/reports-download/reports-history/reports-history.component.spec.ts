import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ReportsHistoryComponent } from './reports-history.component';

describe('ReportsHistoryComponent', () => {
  let component: ReportsHistoryComponent;
  let fixture: ComponentFixture<ReportsHistoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportsHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportsHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
