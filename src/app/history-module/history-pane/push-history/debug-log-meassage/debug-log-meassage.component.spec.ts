import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DebugLogMeassageComponent } from './debug-log-meassage.component';

describe('DebugLogMeassageComponent', () => {
  let component: DebugLogMeassageComponent;
  let fixture: ComponentFixture<DebugLogMeassageComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DebugLogMeassageComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DebugLogMeassageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
