import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketSummaryPaneComponent } from './ticket-summary-pane.component';

describe('TicketSummaryPaneComponent', () => {
  let component: TicketSummaryPaneComponent;
  let fixture: ComponentFixture<TicketSummaryPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TicketSummaryPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicketSummaryPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
