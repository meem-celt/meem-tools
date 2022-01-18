import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PushHistoryComponent } from './push-history.component';

describe('PushHistoryComponent', () => {
  let component: PushHistoryComponent;
  let fixture: ComponentFixture<PushHistoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PushHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PushHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
