import { Component, Input, OnChanges, SimpleChanges, EventEmitter, Output, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'wizard-datatable-summary',
  templateUrl: './datatable-summary.component.html'
})
export class DatatableSummaryComponent implements OnChanges, AfterViewInit {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isValid = new EventEmitter<boolean>();
  @Output() centPercentage = new EventEmitter<boolean>();
  @Input() pageName: any;
  @Input() submit: any;
  @Input() meta: any;

  data: any = [];
  overallData: any;
  height = '600px';
  limit = 14;
  activeGoalData: any;
  activeDTTabData: any;
  bulkOperationType: string;
  initialLoad = true;
  componentName: string = '';
  existsNewGoals: boolean = false;
  tabs: any;
  constructor(private dataShare: DataShareService, private cdr: ChangeDetectorRef) {
    this.setBulkOperationType();
    this.getLatestWizard();
    this.dataShare.getBulkUploadDatatableSummaryStatus().subscribe(result => {
      if (result) {
        setTimeout(() => {
          this.loadData();
          this.getOverallData();
          this.getLatestWizard();
          this.isNewGoalsExists(this.tabs)
        }, 500);
      }
    });
  }

  setBulkOperationType() {
    this.bulkOperationType = sessionStorage.getItem("bulkOperationType");
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.submit !== undefined && !changes.submit.firstChange) {
      this.valueUpdated.emit(true);
    }
  }

  ngAfterViewInit() {
    this.componentName = this.meta[this.bulkOperationType == 'Goal' ? 'goals' : 'proposalLineItems']['componentName'];
    this.isValid.emit(true);
    setTimeout(() => {
      if (window.innerHeight) {
        this.height = (window.innerHeight - 400).toString().concat('px');
        this.limit = Math.round((window.innerHeight - 400) / 40);
      }
    }, 500);
    this.cdr.detectChanges();
  }

  getLatestWizard() {
    this.existsNewGoals = false;
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    wizard?.lineItems.forEach(lineItem => {
      lineItem['goals'].filter(el => !el.hasOwnProperty("id")).length > 0 ? this.existsNewGoals = true : false;
    });
  }

  isNewGoalsExists(tabs) {
      this.tabs = tabs;
      let key = this.existsNewGoals ? 'goalNew' : 'goalExisting';
      let tab = tabs[0].tab.find(obj => obj?.meta?.dataSource === key);
      if ((!this.activeDTTabData && tab?.displayName) || (this.activeDTTabData?.displayName !== tab?.displayName)) {
        this.activeDTTabData = tab;
        this.dataShare.setTabReload(tab.displayName);
      }
  }

  loadData() {
    this.data = [];
    if (this.activeDTTabData && this.activeDTTabData.hasOwnProperty('meta') && this.activeDTTabData['meta'].hasOwnProperty('dataSource')) {
      let data = JSON.parse(sessionStorage.getItem("wizard"));
      this.overallData = data;
      switch (this.activeDTTabData.meta.dataSource) {
        case "goalExisting":
        case "goalNew":
          if (data && data.hasOwnProperty('lineItems')) {
            data['lineItems'].forEach(lineItems => {
              if (lineItems && lineItems.hasOwnProperty('goals')) {
                if (this.activeDTTabData.meta.dataSource == 'goalExisting') {
                  this.data.push(...lineItems['goals'].filter(el => el.hasOwnProperty("id")));
                } else {
                  this.data.push(...lineItems['goals'].filter(el => !el.hasOwnProperty("id")));
                }
              }
            });
          }
          break;
        default:
          this.data = data;
          break;
      }
    }

    if (this.initialLoad && this.data.length == 0) {
      setTimeout(() => {
        this.dataShare.setTabReload('New ' + this.bulkOperationType);
      }, 500);
      this.initialLoad = false;
    }
  }

  getOverallData() {
    this.overallData = [];
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data && data.hasOwnProperty('lineItems')) {
      data['lineItems'].forEach(lineItems => {
        if (lineItems && lineItems.hasOwnProperty('goals')) {
          this.overallData.push(...lineItems['goals']);
        }
      });
    }
  }
}
