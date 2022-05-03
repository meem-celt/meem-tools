import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { LineItemMetaData } from 'src/app/_models/lineItem';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormUtilService } from 'src/app/_services/form-util.service';

@Component({
  selector: 'app-lead-li-pane',
  templateUrl: './lead-li-pane.component.html',
  styleUrls: ['./lead-li-pane.component.scss']
})

export class LeadLIPaneComponent implements OnChanges {
  @Input() id: number;
  addButtonToggle: any;
  loadTargeting: boolean;
  lineItemdata: LineItemMetaData;
  lineItemCount: number;
  currencyFormat: string;
  editConfig: {};
  preset = 'LineItemTargetingPreset';
  targetingData: any = {};

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService,
    private formUtilService: FormUtilService,
    private preference: PrefrencesService
  ) {
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id.currentValue) {
      this.id = changes.id.currentValue;
      this.loadData();
      this.getLineItemTargeting();
    }
  }

  loadData() {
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

  closeNav() {
    this.dataShare.toggleLineItemPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  openEditPaneTrigger() {
    this.closeNav();
    this.formUtilService.setCreateEditForm(this.id, '/core/lineItemDetail');
  }
}