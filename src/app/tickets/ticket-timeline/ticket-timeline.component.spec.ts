import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TicketTimelineComponent } from './ticket-timeline.component';

describe('TicketTimelineComponent', () => {
  let component: TicketTimelineComponent;
  let fixture: ComponentFixture<TicketTimelineComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TicketTimelineComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicketTimelineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
