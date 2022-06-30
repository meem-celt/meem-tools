import { Component, Input } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-ticket-pane',
  templateUrl: './ticket-pane.component.html',
  styleUrls: ['./ticket-pane.component.scss']
})
export class TicketPaneComponent{
  @Input() ticketId;
  @Input() status;
  subTab = 0;

  getTitleCase(string: string) {
    return Utility.getTitleCase(string);
  }
}
