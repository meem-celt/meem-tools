import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ContextualLevelPushHistoryComponent } from './contextual-level-push-history.component';

describe('ContextualLevelPushHistoryComponent', () => {
  let component: ContextualLevelPushHistoryComponent;
  let fixture: ComponentFixture<ContextualLevelPushHistoryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ContextualLevelPushHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContextualLevelPushHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
