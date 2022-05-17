import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-ticket-summary-pane',
  templateUrl: './ticket-summary-pane.component.html',
  styleUrls: ['./ticket-summary-pane.component.scss']
})
export class TicketSummaryPaneComponent implements OnChanges {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() ticketId;
  contextName = '';
  loaded = false;
  name: string = '';
  status: string = '';
  permission: string;
  constructor(private service:ApiService,
    private dataShare: DataShareService) {
  }

  ngOnChanges(changes) {
    if (changes && changes.ticketId && changes.ticketId.currentValue !== undefined) {
      this.ticketId = changes.ticketId.currentValue;
      localStorage.setItem('ticketId', this.ticketId.toString());
      this.getData();
    }
  }

  getData() {
    this.service.getTicket(this.ticketId, { fields: 'content_type__model,object_id,status__name,current_user_permission' }).subscribe(res => {
      if (res && res.content_type.hasOwnProperty('model')) {
        res.content_type.model === 'lineitem' ? res.content_type.model = 'lineItem' : '';
        this.service.getBaseURL(`core/${res.content_type.model}/${res.object_id}/?fields=name`).subscribe(rslt => {
          this.name = rslt.name;
          this.status = res.status ? res.status.name : 'To do';
          this.contextName = res.content_type ? res.content_type.model : '';
          this.loaded = true;
        })
      }
      res?.current_user_permission ? this.permission = res.current_user_permission : '';
    });
    this.dataShare.setPermission('admin');
  }

  openEditPaneTrigger() {
    this.openEditPane.emit({ permission: this.permission });
  }

  closeNav() {
    this.closePane.emit(true);
  }
}
