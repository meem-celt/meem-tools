import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-lead-summary-pane',
  templateUrl: './lead-summary-pane.component.html',
  styleUrls: ['./lead-summary-pane.component.scss']
})
export class LeadSummaryPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<boolean>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() leadId: string;
  @Input() isPackage = false;
  @Input() isEdit: boolean;
  @Input() tab: string;
  @Input() showLeadSummary: boolean;
  name: string;
  contextName: string;
  loaded = false;

  constructor(private service: ApiService) { }

  ngOnInit(): void {
    this.service.getLead(this.leadId, { fields: 'name' }).subscribe(res => {
      if (res) {
        this.name = res.name;
        this.loaded = true;
      }
    });
  }

  close() {
    this.closePane.emit(false);
  }

  openEditPaneTrigger() {
    this.openEditPane.emit(false);
  }
}
