import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketPaneComponent } from './ticket-pane.component';

describe('TicketPaneComponent', () => {
  let component: TicketPaneComponent;
  let fixture: ComponentFixture<TicketPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TicketPaneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicketPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
