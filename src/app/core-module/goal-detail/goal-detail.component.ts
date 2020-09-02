import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'app-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class:'row mx-0 col flex-column align-content-center'
 } 
})
export class GoalDetailComponent implements OnInit {
  goalDetails;
  metaData = {};
  count;
  expandDeliveryStatus = false;
  goalId;
  counter;
  header;
  campainId;
  leadDetailId;
  leadData;
  end = 3;
  leadOptionsCount: number;
  expand = false;
  expandTableView = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  loaded = false;
  metaDataLoaded = false;
  constructor(private service: ApiService, private route: ActivatedRoute, private datePipe: FormatDatePipe, private dataShare: DataShareService,  private changeDetector : ChangeDetectorRef) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.goalId = params['id'];
    });
    this.service.getGoalDeliveryDataById(this.goalId)
      .subscribe((result: any) => {
        this.goalDetails = result;
        this.campainId = result.campaign.id;
        this.getData();
        this.counter = '1';
        this.header = 'Summary';
        this.count = Object.keys(this.metaData).length;
      });
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }
  expandView() {
    this.expand = !this.expand;
  }

  getData() {
    this.service.getLeadCaptionData(this.campainId).subscribe(result => {
      this. leadData = result;
      this.loaded = true;
      this.leadOptionsCount = result.leadOptions.length;
      this.changeDetector.detectChanges();
        if (this.leadData) {
          this.dataShare.setStickyHeaderTitle({ 'ellipsesText': this.title.nativeElement.innerText, 'tooltipText': this.goalDetails.name });
        }
    });
  }
}
