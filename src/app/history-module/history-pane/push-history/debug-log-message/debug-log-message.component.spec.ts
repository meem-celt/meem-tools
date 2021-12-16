import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DebugLogMessageComponent } from './debug-log-message.component';

describe('DebugLogMessageComponent', () => {
  let component: DebugLogMessageComponent;
  let fixture: ComponentFixture<DebugLogMessageComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebugLogMessageComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebugLogMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
