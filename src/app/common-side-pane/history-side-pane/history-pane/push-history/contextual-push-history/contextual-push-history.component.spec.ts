import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContextualPushHistoryComponent } from './contextual-push-history.component';

describe('ContextualPushHistoryComponent', () => {
  let component: ContextualPushHistoryComponent;
  let fixture: ComponentFixture<ContextualPushHistoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContextualPushHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContextualPushHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
