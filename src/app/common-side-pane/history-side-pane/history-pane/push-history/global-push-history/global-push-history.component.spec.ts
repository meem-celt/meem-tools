import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GlobalPushHistoryComponent } from './global-push-history.component';

describe('GlobalPushHistoryComponent', () => {
  let component: GlobalPushHistoryComponent;
  let fixture: ComponentFixture<GlobalPushHistoryComponent>;

  beforeEach(async(() => {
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
