import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-goal-pane',
  templateUrl: './goal-pane.component.html',
  styleUrls: ['./goal-pane.component.scss']
})
export class GoalPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: number;
  goal: any;
  targetingCount = 0;
  targetingData: any;
  adServer: string;
  allLoaded = [false, false];
  permission: string;
  isTargeting: boolean;
  tabs = ['Targeting'];
  creativeData = { 'details' : [] };
  subTab = 0;
  mappings = {    
    'Creative': 'extra_data__creative_link',
    'Landing Page': 'extra_data__landing_page_link',
    'Style List' : 'extra_data__style_list'
  };

  constructor(private utilService: UtilsService, 
    private router: Router, 
    public cdr: ChangeDetectorRef,
    private api: ApiService,
    private utilsService: UtilsService) { }

  ngOnInit(): void {
    this.id = this.data.id;
    if (this.utilService.isPageComponentActions('CreativesGoalPane')) {
      this.tabs.push('Creatives');
      this.getCreativesData(this.id);
    }
  }

  async getBaseData(result: any) {
    this.goal = result;
    this.adServer = this.goal.server?.name;
    this.permission = this.goal.current_user_permission;
    this.allLoaded[0] = true;
    let noTargetingServers = await this.utilService.getNoTargetingServers();
    this.isTargeting = !noTargetingServers.includes(this.adServer);
    this.targetingData = await this.utilsService.getTargetingData(this.adServer, this.id, this.goal );
    if (!this.isTargeting) {
      this.allLoaded[1] = true;
    }
    this.cdr.detectChanges();
  }

  getTitleState(state: any) {
    if (state.name === 'Live' || state.name === 'Completed' || state.name === 'Paused' || state.name === 'Active') {
      return true;
    } else {
      return false;
    }
  }

  getCapitalized(str: string) {
    return this.utilService.getStrWithoutUnderscores(str);
  }

  closeNav(doRedirection = false) {
    this.closePane.emit(false);

    if (doRedirection) {
      this.router.navigate(['/core/goalDetail/', this.id]);
    }
  }

  getCreativesData(id: number) {
    this.api.getBaseURL(`creatives/creative/?depth=2&noPagination=true&ordering=id&creatives_based_on_goal_id=` + id).subscribe(res => {
      if (res) {
        this.creativeData = { 'details': [ ...res ] }
      }
      this.cdr.detectChanges();
    });
  }
}
