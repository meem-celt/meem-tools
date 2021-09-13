import { Component, Input, OnChanges, OnInit, SimpleChanges, EventEmitter, Output, AfterViewInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'wizard-datatable-summary',
  templateUrl: './datatable-summary.component.html',
  styleUrls: ['./datatable-summary.component.scss']
})
export class DatatableSummaryComponent implements OnChanges, AfterViewInit, OnInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isValid = new EventEmitter<boolean>();

  @Input() pageName: any;
  @Input() submit: any;
  @Input() summaryKeys: [];
  data: any = [];
  height = '600px';
  limit = 14;
  activeGoalData: any;
  activeDTTabData: any;
  bulkOperationType: string;

  constructor(private dataShare: DataShareService) {
    this.setBulkOperationType();
    this.dataShare.getBulkUploadDatatableSummaryStatus().subscribe(result => {
      console.log({result})
      if (result) {
        this.loadData();
      }
    });
  }

  setBulkOperationType() {
    this.bulkOperationType = sessionStorage.getItem("bulkOperationType");
  }

  ngOnChanges(changes: SimpleChanges) {
    if (!changes.submit.firstChange) {
      this.valueUpdated.emit(true);
    }
  }


  ngOnInit(){
    // this.dataShare.getBulkUploadDatatableSummaryStatus().subscribe()
    // this.dataShare.getBulkUploadDatatableSummaryStatus().subscribe(result => {
    //   console.log({result})
    //   if (result) {
    //     this.loadData();
    //   }
    // });
  }

  ngAfterViewInit() {
    this.isValid.emit(true);
    setTimeout(() => {
      if (window.innerHeight) {
        this.height = (window.innerHeight - 400).toString().concat('px');
        this.limit = Math.round((window.innerHeight - 400) / 40);
      }
    }, 500);
  }

  loadData() {
    this.data = [];
    if (this.activeDTTabData && this.activeDTTabData.hasOwnProperty('meta') && this.activeDTTabData['meta'].hasOwnProperty('dataSource')) {
      let data = JSON.parse(sessionStorage.getItem("wizard"));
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

  }
}
