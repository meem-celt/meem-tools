import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { LineItemMetaData } from 'src/app/_models/lineItem';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'app-line-item-pane',
  templateUrl: './line-item-pane.component.html',
  styleUrls: ['./line-item-pane.component.scss']
})

export class LineItemPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: number;
  lineItemdata: LineItemMetaData;
  lineItemCount: number;
  currencyFormat: string;
  preset = 'LineItemTargetingPreset';
  targetingData: any = {};
  permission: string;

  constructor (private service: ApiService, private preference: PrefrencesService) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    this.loadData();
  }

  loadData() {
    this.permission = this.data.permission;
    this.id = this.data.id;
    this.service.getLineItem(this.id, '?fields=id,name,targetingJSON').subscribe((result: any) => {
      if (result) {
        this.lineItemdata = result;
        this.targetingData = result.targetingJSON;
      }
    });
  }

  closeNav() {
    this.closePane.emit(false);
  }

  openEditPaneTrigger() {
    this.openEditPane.emit({permission: this.permission});
  }
}
