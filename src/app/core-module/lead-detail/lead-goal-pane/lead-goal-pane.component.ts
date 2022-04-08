import { Component, OnInit, Input, AfterViewInit, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { FormUtilService } from 'src/app/_services/form-util.service';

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
  isButtonDisabled: Boolean = true;
  adServer: string;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private utilService: UtilsService,
    private service: ApiService,
    private formUtilService: FormUtilService) { }


    ngOnChanges(changes: SimpleChanges) {
      if (changes.id && changes.id.currentValue !== undefined) {
        this.getMeta();
        this.getBaseData();
        this.getTargetingData();
        this.checkIfEditEnabled();
      }
    }

  closeNav() {
    this.dataShare.toggleGoalPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  getBaseData() {
      const params = { 'fields': 'id,name,server,revenue,object_state', 'depth': 1 };
      this.service.getGoal(this.id.toString(), params).subscribe(result => {
        this.goal = result;
        this.adServer = this.goal?.server?.name;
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
    this.service.getGoalTargetingData(this.id)
      .subscribe((result: any) => {
        if (result) {
          this.goalSummaryCount = Object.keys(result).length;
          this.goalSummary = result;
          this.goalSummaryLoaded = true;
        }
      });
  }

  async checkIfEditEnabled() {
    this.isButtonDisabled = await this.utilService.checkIfEnityEditEnabled(this.id,'/core/goalDetail');
  }

  openEditPaneTrigger() {
    this.closeNav();
    this.formUtilService.setCreateEditForm(this.id, '/core/goalDetail');
  }

  getTitleState(state) {
    if(state.name==='Live'||state.name==='Completed'||state.name==='Paused'||state.name==='Active'){
      return true;
    }else{
      return false;
    }
  }

  getCapitalized(str) {
    return this.utilService.getStrWithoutUnderscores(str);
  }
}