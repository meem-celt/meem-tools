import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { LineItemMetaData } from 'src/app/_models/lineItem';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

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
  lineItemMetadata: any;
  lineItemCount: number;
  currencyFormat: string;
  editConfig: {};

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private service: ApiService,
    private pageConfig: PageComponentActionsService,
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
    if(changes.id.currentValue) {
      this.id = changes.id.currentValue;
      this.loadData();
    }
  }

  loadData() {
    this.loadTargeting = true;
    this.service.getLineItem(this.id, '?fields=id,name').subscribe((result: any) => {
      if (result) {
        this.lineItemdata = result;
      }
    });
    this.service.getLineItemMetadata(this.id).subscribe((result: any) => {
      if (result) {
        this.lineItemMetadata = result;
      }
    });
  }

  loadTargetingComponent(){
    this.loadTargeting = true;
  }

  closeNav() {
    this.dataShare.toggleLineItemPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  openEditPaneTrigger() {
    this.closeNav();
    
    this.pageConfig.getButtonConfig('isEdit').subscribe(result => {
      if (result) {
        let buttonConfig = [];
        result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === "/core/lineItemDetail") { buttonConfig.push(el) } }));
        if (buttonConfig.length > 0) {
          if (buttonConfig[0] && buttonConfig[0]['meta'] && buttonConfig[0]['meta']['isSetConfigType']) {
            this.setFormType(buttonConfig);
          }
          this.editConfig = buttonConfig[0];
        } else {
          this.editConfig = null;
        }
        
        this.dataShare.toggleWizardState({ 'open': true, 'id': this.id, 'type': this.editConfig['formName'], 'title': this.editConfig['name'], 'createAnother': false, 'customDisplayData': false });
      }
    });
  }

  setFormType(buttonConfig) {
    const route = this.router.url.split('/');
    const id = route[route.length - 1];
    const param = buttonConfig[0]['meta']['param'].join(',');
    const url = buttonConfig[0]['meta']['url'] + 'id=' + id + '&fields=' + param + '&';
    this.service.getBaseURL(url).subscribe(result => {
      if (result && result.results) {
        const type = result.results[0].lineitem_type;
        let config = buttonConfig[0]['meta']['formTypeMapping'].filter(el => el.value === type);
        if (config.length > 0) {
          buttonConfig[0].type = config[0].type;
          buttonConfig[0].key = config[0].key;
          buttonConfig[0].name = config[0].name;
          buttonConfig[0].formName = config[0].formName;
          this.editConfig = buttonConfig[0];
        }
      }
    });
  }
}