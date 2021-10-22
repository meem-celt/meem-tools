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
  @Output() public name = new EventEmitter<string>();
  @Output() public close = new EventEmitter<boolean>();
  @Input() parameters;
  @Input() reconEditTab;
  @Input() reconTab;
  id: number;
  page: string;
  data: any;
  contextName: string;
  contextualPageName: string;
  showAllReport = false;
  tab = 1;
  editLevel;
  goalName;
  leadPageName;
  leadId;
  nameFromDrllDownTab;
  leadNameClick;

  constructor(private api: ApiService,
    private dataShare: DataShareService, private router: Router, ) {
      this.dataShare.getRevenueReconcilationPane().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          if (result['isOpened']) {
            document.querySelector("body").style.overflow = "hidden";
            document.documentElement.style.setProperty('--goalPaneHeight', 'calc(100vh - 200px)');
          } else {
            document.querySelector("body").style.overflow = "auto";
          }
        }
      });
      this.dataShare.getRevenueReconcilationEditPane().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          if (result['isOpened']) {
            document.querySelector("body").style.overflow = "hidden";
            document.documentElement.style.setProperty('--goalPaneHeight', 'calc(100vh - 250px)');
          } else {
            document.querySelector("body").style.overflow = "auto";
          }
        }
      });
     }

  ngOnInit(): void {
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
      this.titleData();
    } else if (this.page == 'goalDetail') {
      this.contextName = 'Goal';
      this.titleData();
    }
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
        this.name.emit(name);
      } else {
        this.data = { 'id': this.id, 'name': this.nameFromDrllDownTab };
        this.name.emit(name);
        this.leadNameClick = this.leadPageName ? this.leadPageName : this.data.name;
      }
    });
  }

  closeNav() {
    if (this.editLevel && this.editLevel === 'leadPage') {
      this.dataShare.toggleRevenueReconcilationEditPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
      this.dataShare.toggleRevenueReconcilationPane({
        'isOpened': true, 'activeURL': this.router.url, 'tab': this.tab,
        'id': this.leadId, 'page': 'leadDetail', 'name': this.leadPageName
      });
    } else {
      this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
    }
  }
}