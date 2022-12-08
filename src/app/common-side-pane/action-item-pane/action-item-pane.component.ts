import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-action-item-pane',
  templateUrl: './action-item-pane.component.html',
  styleUrls: ['./action-item-pane.component.scss']
})

export class ActionItemPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: number;
  actionItemdata: any;
  loaded = false;
  permission: string;

  constructor () { }

  ngOnInit(): void {
    this.id = this.data.id;
  }

  getBaseData(result: any) {
    this.actionItemdata = result;
    this.permission = this.actionItemdata.current_user_permission;
    this.loaded = true;
  }

  closeNav() {
    this.closePane.emit(false);
  }
}
