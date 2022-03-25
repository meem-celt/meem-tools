import { Component, Input, OnChanges, SimpleChanges, EventEmitter, Output, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'wizard-datatable-summary',
  templateUrl: './datatable-summary.component.html',
  styleUrls: ['./datatable-summary.component.scss']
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

  constructor(private dataShare: DataShareService, private cdr: ChangeDetectorRef) {
    this.setBulkOperationType();

    this.dataShare.getBulkUploadDatatableSummaryStatus().subscribe(result => {
      if (result) {
        this.loadData();
        this.getOverallData();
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

  loadData() {
    this.data = [];
    if (this.activeDTTabData && this.activeDTTabData.hasOwnProperty('meta') && this.activeDTTabData['meta'].hasOwnProperty('dataSource')) {
      let data = JSON.parse(sessionStorage.getItem("wizard"));
      this.overallData = data;
      switch (this.activeDTTabData.meta.dataSource) {
        case "goalExisting":
          if (data && data.hasOwnProperty('lineItems')) {
            data['lineItems'].forEach(lineItems => {
              if (lineItems && lineItems.hasOwnProperty('goals')) {
                this.data.push(...lineItems['goals'].filter(el => el.hasOwnProperty("id")));
              }
            });
          }
          break;
        case "goalNew":
          if (data && data.hasOwnProperty('lineItems')) {
            data['lineItems'].forEach(lineItems => {
              if (lineItems && lineItems.hasOwnProperty('goals')) {
                this.data.push(...lineItems['goals'].filter(el => !el.hasOwnProperty("id")));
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
