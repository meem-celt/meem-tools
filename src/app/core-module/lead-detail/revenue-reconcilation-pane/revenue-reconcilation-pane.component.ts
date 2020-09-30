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
  constructor(private api: ApiService,
    private dataShare: DataShareService, private router: Router,) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.parameters && changes.parameters.currentValue) {
      this.id = changes.parameters.currentValue['id'];
      this.page = changes.parameters.currentValue['page'];
      this.editLevel  = changes.parameters.currentValue['editLevel'];
      this.goalName = changes.parameters.currentValue['goalName'];
      
      if(changes.reconEditTab && changes.reconEditTab.currentValue) {
        this.tab = parseInt(changes.reconEditTab.currentValue);
      }
      if(changes.reconTab && changes.reconTab.currentValue) {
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
    this.dataShare.getStickyHeaderTitle().subscribe(result=> {
      const name = this.goalName ? this.goalName : result['tooltipText']; // result['tooltipText']
      this.leadPageName = result['tooltipText'];;
      this.data = {'id': this.id, 'name': name };
      this.name.emit(name);
    });
  } 

  closeNav() {
    if(this.editLevel && this.editLevel === 'leadPage') {
      this.dataShare.toggleRevenueReconcilationEditPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
      this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url, 'id': null, 'tab': this.tab });
    } else {
      this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
    }
  }
}