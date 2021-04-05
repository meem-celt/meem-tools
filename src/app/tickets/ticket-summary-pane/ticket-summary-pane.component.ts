import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-ticket-summary-pane',
  templateUrl: './ticket-summary-pane.component.html',
  styleUrls: ['./ticket-summary-pane.component.scss']
})
export class TicketSummaryPaneComponent implements OnInit {
  @Input() ticketId;
  @Output() public openEditPane = new EventEmitter<boolean>();

  contextName = 'Ticket';
  loaded = false;
  name: string = '';

  constructor(
    private dataShare:DataShareService, 
    private router: Router, 
    private service:ApiService
  ) {
  }

  ngOnInit(): void {
    this.service.getTicket(this.ticketId, { fields:'object_id' }).subscribe(res => {
      if (res) {
        this.service.getLead(res.object_id, { fields: 'name' }).subscribe(res => {
          this.name = res.name;
          this.loaded = true;
        })
      }
    });
  }

  openEditPaneTrigger() {
    this.openEditPane.emit(true);
  }

  closeNav() {
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
