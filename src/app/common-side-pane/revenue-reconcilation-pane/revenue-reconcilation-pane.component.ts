import { Component, OnInit, SimpleChanges, Output, EventEmitter, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-revenue-reconcilation-pane',
  templateUrl: './revenue-reconcilation-pane.component.html',
  styleUrls: ['./revenue-reconcilation-pane.component.scss']
})
export class RevenueReconcilationPaneComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  @Input() parameters;
  id: number;
  page: string;
  data: any;
  contextName: string;
  tab = 1;
  editLevel;
  goalName;
  leadPageName;
  leadId;
  nameFromDrllDownTab;
  leadNameClick;

  constructor(private dataShare: DataShareService, private router: Router) {
    document.documentElement.style.setProperty('--goalPaneHeight', 'calc(100vh - 250px)');
     }

  ngOnInit(): void {
    this.id = this.parameters['id'];
    this.page = this.parameters['page'];
    this.editLevel = this.parameters['editLevel'];
    this.goalName = this.parameters['goalName'];
    this.nameFromDrllDownTab = this.parameters['name'] ? this.parameters['name'] : this.parameters['goalName'];
    this.leadPageName = this.parameters['editLevelName'];
    this.leadId = this.parameters['editLevelId'];
    this.getData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.parameters && changes.parameters.currentValue) {
      this.id = changes.parameters.currentValue['id'];
      this.page = changes.parameters.currentValue['page'];
      this.editLevel = changes.parameters.currentValue['editLevel'];
      this.goalName = changes.parameters.currentValue['goalName'];
      this.nameFromDrllDownTab = changes.parameters.currentValue['name'] ? changes.parameters.currentValue['name'] : changes.parameters.currentValue['goalName'];
      this.leadPageName = changes.parameters.currentValue['leadName'];
      this.leadId = changes.parameters.currentValue['leadId'];

      if (changes.reconEditTab && changes.reconEditTab.currentValue) {
        this.tab = parseInt(changes.reconEditTab.currentValue);
      }
      if (changes.reconTab && changes.reconTab.currentValue) {
        this.tab = parseInt(changes.reconTab.currentValue);
      }
      this.getData();
    }
  }

  getData() {
    if (this.page == 'leadDetail') {
      this.contextName = 'Lead';
    } else if (this.page == 'goalDetail') {
      this.contextName = 'Goal';
    } else if (this.page == 'campaignDetail') {
      this.contextName = 'Campaign';
    }
    this.titleData();
  }

  titleData() {
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result && !this.router.url.includes('revenueDrilldown')) {
        let tooltipText = '';
        if(result['title']) {
          tooltipText = result['title'];
        }
        if(result['data'] && result['data'].name) {
          tooltipText = result['data'].name;
        }
        const name = this.goalName ? this.goalName : tooltipText; // result['tooltipText']
        this.leadPageName = tooltipText;
        this.data = { 'id': this.id, 'name': name };
      } else {
        this.data = { 'id': this.id, 'name': this.nameFromDrllDownTab };
        this.leadNameClick = this.leadPageName ? this.leadPageName : this.data.name;
      }
    });
  }

  close() {
    this.closePane.emit(false);
  }
}