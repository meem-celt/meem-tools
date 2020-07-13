import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'app-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss']
})
export class GoalDetailComponent implements OnInit {
  goalDetails;
  metaData = [];
  count;
  expandDeliveryStatus = false;
  goalId;
  counter;
  header;
  lineItemId;
  campainId;
  leadDetailId;
  lineItemData;
  end = 3;
  leadOptionsCount: number;
  expand = false;
  expandTableView = false;
  page = 'goalTargeting';
  goalTargeingData;
  expandMetaData = false;

  @ViewChild('title', { static: false }) title: ElementRef;
  constructor(private service: ApiService, private route: ActivatedRoute, private router: Router, private datePipe: FormatDatePipe, private dataShare: DataShareService, private changeDetector: ChangeDetectorRef, private breadcrumbService: BreadcrumbService) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.goalId = params['id'];
    });
    this.service.getGoalDeliveryDataById(this.goalId)
      .subscribe((result: any) => {
        this.goalDetails = result;
        this.dataShare.setStickyHeaderTitle(this.goalDetails.name);
        this.breadcrumbService.addBreadcrumb({type: 'Goal Detail', label: this.goalDetails.name, url: this.router.url })
        this.dataShare.toggleEditPencilTopHeaderState(true);
        this.lineItemId = result.lineItem.id;
        this.campainId = result.campaign.id;

        this.getData();
        this.getMetaData(this.goalId);
        this.counter = '1';
        this.header = 'Goal Targeting Summary';
      });

      this.getGoalTargetingData();
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  getData() {
    this.service.getLeadCaptionData(this.campainId).subscribe(result => {
      this. lineItemData = result;
      this.leadOptionsCount = result.leadOptions.length;
      this.changeDetector.detectChanges();
          if (this.lineItemData) {
            this.dataShare.setStickyHeaderTitle({ 'ellipsesText': this.title.nativeElement.innerText, 'tooltipText': this. lineItemData.name });
          }
    });
  }

  getGoalTargetingData() {
    this.service.getGoalTargetingData(this.goalId).subscribe(result => {
      this.goalTargeingData = result;
    });
  }
  
  toggleView($event) {
  }

  getMetaData(id) {
    this.service.getgoalMetadata(id).subscribe(result => {
      this.metaData = result;
      this.count = Object.keys(this.metaData).length;
    },
    error => {this.metaData= [];
      this.count = 0;
    });
  }

  setElementCount(count) {
    this.count = count;
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }

  calculateMetadataTableWidth() {
    let width = '';
    if (this.count >= 12 && this.count <= 14) {
      document.documentElement.style.setProperty('--cards-columns-count', '5');
      width = 'col-8';
    }
    else if (this.count >= 15 && this.count <= 17) {
      document.documentElement.style.setProperty('--cards-columns-count', '6');
      width = 'col-9';
    }
    else if (this.count >= 18 && this.count <= 20) {
      document.documentElement.style.setProperty('--cards-columns-count', '7');
      width = 'col-10';
    }
    else if (this.count >= 21 && this.count <= 23) {
      document.documentElement.style.setProperty('--cards-columns-count', '8');
      width = 'col-12';
    }

    return width;
  }
}
