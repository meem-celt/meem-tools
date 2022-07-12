import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { GlobalPushHistoryComponent } from './global-push-history.component';

describe('GlobalPushHistoryComponent', () => {
  let component: GlobalPushHistoryComponent;
  let fixture: ComponentFixture<GlobalPushHistoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GlobalPushHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GlobalPushHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
