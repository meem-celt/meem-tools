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
  @Input() isEdit: boolean;
  @Input() data: any;
  id: string;
  isPackage = false;
  tab: string;
  showLeadSummary: boolean;
  name: string;
  contextName: string;
  loaded = false;

  constructor(private service: ApiService) { }

  ngOnInit(): void {
    this.id = this.data.id;
    this.isPackage = this.data.isPackage;
    this.tab = this.data.tab;
    this.showLeadSummary = this.data.showLeadSummary;
    this.contextName = this.isPackage ? 'Package' : 'Lead';
    this.service.getLead(this.id, { fields: 'name' }).subscribe(res => {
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
