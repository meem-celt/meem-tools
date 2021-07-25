import { Component, OnInit, Input, AfterViewInit, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { WizardComponent } from 'src/app/wizard-module/wizard/wizard.component';

@Component({
  selector: 'app-lead-goal-pane',
  templateUrl: './lead-goal-pane.component.html',
  styleUrls: ['./lead-goal-pane.component.scss']
})
export class LeadGoalPaneComponent {
  @Input() id: number;
  goal: any;
  meta: any;
  goalSummaryCount;
  goalSummary;
  goalLoaded = false;
  metaLoaded = false;
  goalSummaryLoaded = false;
  editConfig: {};

  constructor(private dataShare: DataShareService,
    private modalService: BsModalService,
    private router: Router,
    private pageConfig: PageComponentActionsService,
    private service: ApiService) { }


    ngOnChanges(changes: SimpleChanges) {
      if (changes.id && changes.id.currentValue !== undefined) {
        this.getMeta();
        this.getBaseData();
        this.getTargetingData();
      }
    }

  closeNav() {
    this.dataShare.toggleGoalPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  getBaseData() {
      const params = { 'fields': 'id,name,server,revenue', 'depth': 1 };
      this.service.getGoal(this.id.toString(), params).subscribe(result => {
        this.goal = result;
        this.goalLoaded = true;
      });
  }

  getMeta() {
    if(this.id) {
      this.service.getGoal(this.id.toString().concat('/get_pane_meta')).subscribe(result => {
        this.meta = result;
        this.metaLoaded = true;
      });
    }
  }
 
  getTargetingData() {
    this.service.getGoalDetailSummary(this.id)
      .subscribe((result: any) => {
        if (result) {
          this.goalSummary = result;
          this.goalSummaryLoaded = true;
        }
      })
  }

  openEditPaneTrigger() {
    this.closeNav();
    
    this.pageConfig.getButtonConfig('isEdit').subscribe(result => {
      if (result) {
        let buttonConfig = [];
        result.reverse().filter(el => el['identifier'].filter(config => { if (config.name === "/core/goalDetail") { buttonConfig.push(el) } }));
        if (buttonConfig.length > 0) {
          if (buttonConfig[0] && buttonConfig[0]['meta'] && buttonConfig[0]['meta']['isSetConfigType']) {
            this.setFormType(buttonConfig);
          }
          this.editConfig = buttonConfig[0];
        } else {
          this.editConfig = null;
        }
        
        localStorage.removeItem(this.editConfig['sessionStorage']);
        this.modalService.show(WizardComponent, {
          id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
          ignoreBackdropClick: true, keyboard: false, initialState: { name: this.editConfig['key'], id: this.id }
        });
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
