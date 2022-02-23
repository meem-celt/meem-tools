import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextualPushHistoryComponent } from './contextual-push-history.component';

describe('ContextualPushHistoryComponent', () => {
  let component: ContextualPushHistoryComponent;
  let fixture: ComponentFixture<ContextualPushHistoryComponent>;

  beforeEach(async(() => {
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
