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
  @Output() openEditPane = new EventEmitter<boolean>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: number;
  loadTargeting: boolean;
  lineItemdata: LineItemMetaData;
  lineItemCount: number;
  currencyFormat: string;
  preset = 'LineItemTargetingPreset';
  targetingData: any = {};

  constructor (private service: ApiService, private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnInit(): void {
    this.loadData();
    this.getLineItemTargeting();
  }

  loadData() {
    this.id = this.data.id;
    this.loadTargeting = true;
    this.service.getLineItem(this.id, '?fields=id,name').subscribe((result: any) => {
      if (result) {
        this.lineItemdata = result;
      }
    });
  }

  getLineItemTargeting() {
    if (this.id) {
      this.service.getTargetingTabLineItemDetails(this.id).subscribe(results => {
        if (results && results.lineItemDetails) {
          this.targetingData = results.lineItemDetails;
        }
      });
    }
  }

  loadTargetingComponent(){
    this.loadTargeting = true;
  }

  close() {
    this.closePane.emit(false);
  }

  openEditPaneTrigger() {
    this.openEditPane.emit(false);
  }
}
